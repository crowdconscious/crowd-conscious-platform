import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PROCESS-PAYOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Payout function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    // Create Supabase client using service role for database operations
    const supabaseService = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    // Get user session using anon client
    const supabaseAnon = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAnon.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { community_id, amount } = await req.json();
    if (!community_id || !amount) {
      throw new Error("Missing required fields: community_id and amount");
    }
    logStep("Request data validated", { community_id, amount });

    // Verify user has sufficient balance
    const { data: memberReward, error: rewardError } = await supabaseService
      .from('member_rewards')
      .select('available_balance')
      .eq('community_id', community_id)
      .eq('user_id', user.id)
      .single();

    if (rewardError) throw new Error(`Failed to fetch member rewards: ${rewardError.message}`);
    if (!memberReward || memberReward.available_balance < amount) {
      throw new Error("Insufficient balance for payout");
    }
    logStep("Balance verified", { available: memberReward.available_balance, requested: amount });

    // Check if user has payout account set up
    const { data: payoutAccount, error: accountError } = await supabaseService
      .from('member_payout_accounts')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (accountError) throw new Error(`Failed to fetch payout account: ${accountError.message}`);

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    let stripeAccountId = payoutAccount?.stripe_connect_account_id;

    // If no Stripe Connect account exists, create one
    if (!stripeAccountId) {
      logStep("Creating Stripe Connect account");
      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email,
        capabilities: {
          transfers: { requested: true },
        },
      });
      stripeAccountId = account.id;
      logStep("Stripe Connect account created", { accountId: stripeAccountId });

      // Save or update payout account
      await supabaseService
        .from('member_payout_accounts')
        .upsert({
          user_id: user.id,
          stripe_connect_account_id: stripeAccountId,
          account_status: 'pending',
          updated_at: new Date().toISOString(),
        });
      logStep("Payout account saved to database");
    }

    // Check if account is ready for transfers
    const account = await stripe.accounts.retrieve(stripeAccountId);
    if (!account.transfers_enabled) {
      // Create account link for onboarding
      const accountLink = await stripe.accountLinks.create({
        account: stripeAccountId,
        refresh_url: `${req.headers.get("origin")}/rewards`,
        return_url: `${req.headers.get("origin")}/rewards`,
        type: 'account_onboarding',
      });
      
      return new Response(JSON.stringify({ 
        requiresOnboarding: true,
        onboardingUrl: accountLink.url 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Create transfer to the connected account
    const transfer = await stripe.transfers.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      destination: stripeAccountId,
      description: `Community reward payout for ${user.email}`,
    });
    logStep("Stripe transfer created", { transferId: transfer.id, amount: amount });

    // Record the transaction
    const { error: transactionError } = await supabaseService
      .from('reward_transactions')
      .insert({
        community_id: community_id,
        user_id: user.id,
        transaction_type: 'payout',
        amount: -amount, // Negative for payout
        stripe_transfer_id: transfer.id,
        status: 'completed',
        description: 'Reward payout via Stripe transfer',
        processed_at: new Date().toISOString(),
      });

    if (transactionError) {
      logStep("ERROR recording transaction", { error: transactionError });
      throw new Error(`Failed to record transaction: ${transactionError.message}`);
    }
    logStep("Transaction recorded");

    // Update member rewards balance
    const { error: updateError } = await supabaseService
      .from('member_rewards')
      .update({
        available_balance: memberReward.available_balance - amount,
        lifetime_payouts: (memberReward.lifetime_payouts || 0) + amount,
        updated_at: new Date().toISOString(),
      })
      .eq('community_id', community_id)
      .eq('user_id', user.id);

    if (updateError) {
      logStep("ERROR updating member rewards", { error: updateError });
      throw new Error(`Failed to update member rewards: ${updateError.message}`);
    }
    logStep("Member rewards updated");

    return new Response(JSON.stringify({ 
      success: true,
      transferId: transfer.id,
      amount: amount 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in process-payout", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
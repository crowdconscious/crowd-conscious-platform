import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY") ?? "";

  const supabaseClient = createClient(supabaseUrl, anonKey);

  try {
    const { certification_id } = await req.json();
    if (!certification_id) {
      return new Response(JSON.stringify({ error: "Missing certification_id" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Get authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Fetch current dynamic price from DB (in cents)
    const { data: priceData, error: priceError } = await supabaseClient
      .rpc("get_certification_price", { p_certification_id: certification_id });
    if (priceError) throw priceError;
    const unitAmount = priceData as number;

    // Fetch certification name for line item
    const { data: cert, error: certErr } = await supabaseClient
      .from("certifications")
      .select("name")
      .eq("id", certification_id)
      .maybeSingle();
    if (certErr) throw certErr;

    const stripe = new Stripe(stripeSecret, { apiVersion: "2023-10-16" });

    // Try to reuse existing customer by email
    const customers = await stripe.customers.list({ email: user.email ?? undefined, limit: 1 });
    let customerId: string | undefined = undefined;
    if (customers.data.length > 0) customerId = customers.data[0].id;

    // Create pending purchase record using service role (bypass RLS)
    const supabaseService = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const { data: purchaseRow, error: insertErr } = await supabaseService
      .from("certification_purchases")
      .insert({
        certification_id,
        buyer_id: user.id,
        amount: unitAmount,
        currency: "usd",
        status: "pending",
      })
      .select("id")
      .single();
    if (insertErr) throw insertErr;

    const origin = req.headers.get("origin") || "https://dxgkksyyrrwiuiyawuxg.supabase.co";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email ?? undefined,
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: cert?.name || "Certification" },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/payment-success?purchase_id=${purchaseRow.id}`,
      cancel_url: `${origin}/payment-canceled`,
    });

    // Update session id on purchase record
    const { error: updateErr } = await supabaseService
      .from("certification_purchases")
      .update({ stripe_session_id: session.id })
      .eq("id", purchaseRow.id);
    if (updateErr) console.error("Failed to update stripe_session_id:", updateErr);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("create-certification-purchase error:", error?.message || error);
    return new Response(JSON.stringify({ error: error?.message || "Unexpected error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

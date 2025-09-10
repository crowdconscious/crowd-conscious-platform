import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSponsorshipPaymentIntent, calculateFees, amountToCents } from '@/services/stripe';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { needId, amount, currency = 'USD' } = body;

    if (!needId || !amount) {
      return NextResponse.json(
        { error: 'Need ID and amount are required' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be greater than 0' },
        { status: 400 }
      );
    }

    // Verify user is a brand
    const { data: brandProfile, error: brandError } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (brandError || !brandProfile) {
      return NextResponse.json(
        { error: 'Brand profile not found' },
        { status: 403 }
      );
    }

    // Get community need details
    const { data: need, error: needError } = await supabase
      .from('community_needs')
      .select(`
        *,
        communities!inner(id, name, founder_id)
      `)
      .eq('id', needId)
      .single();

    if (needError || !need) {
      return NextResponse.json(
        { error: 'Community need not found' },
        { status: 404 }
      );
    }

    // Check if need is still open for funding
    if (need.status === 'completed' || need.status === 'canceled') {
      return NextResponse.json(
        { error: 'This need is no longer accepting funding' },
        { status: 400 }
      );
    }

    // Check if need is fully funded
    if (need.funding_percentage >= 100) {
      return NextResponse.json(
        { error: 'This need is already fully funded' },
        { status: 400 }
      );
    }

    // Convert amount to cents for Stripe
    const amountInCents = amountToCents(amount);
    
    // Calculate fees
    const fees = calculateFees(amountInCents);

    // Create sponsorship record
    const { data: sponsorship, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .insert({
        brand_id: brandProfile.id,
        community_id: need.communities.id,
        need_id: needId,
        amount: amountInCents,
        platform_fee: fees.platformFee,
        stripe_fee: fees.stripeFee,
        net_amount: fees.netAmount,
        payment_status: 'pending',
        currency: currency.toUpperCase(),
      })
      .select()
      .single();

    if (sponsorshipError) {
      console.error('Failed to create sponsorship:', sponsorshipError);
      return NextResponse.json(
        { error: 'Failed to create sponsorship record' },
        { status: 500 }
      );
    }

    // Create Stripe payment intent
    const paymentIntent = await createSponsorshipPaymentIntent({
      amount: amountInCents,
      currency: currency,
      sponsorshipId: sponsorship.id,
      brandId: brandProfile.id,
      communityId: need.communities.id,
      needId: needId,
      brandEmail: user.email!,
      communityName: need.communities.name,
      needTitle: need.title,
    });

    // Update sponsorship with Stripe payment intent ID
    const { error: updateError } = await supabase
      .from('sponsorships')
      .update({
        stripe_payment_id: paymentIntent.id,
      })
      .eq('id', sponsorship.id);

    if (updateError) {
      console.error('Failed to update sponsorship with payment intent:', updateError);
      // Continue anyway, as the payment intent was created successfully
    }

    // Return payment intent details
    return NextResponse.json({
      paymentIntent: {
        id: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      },
      sponsorship: {
        id: sponsorship.id,
        amount: fees.netAmount,
        platformFee: fees.platformFee,
        stripeFee: fees.stripeFee,
        totalAmount: fees.totalWithFees,
      },
      need: {
        id: need.id,
        title: need.title,
        description: need.description,
        currentFunding: need.current_funding,
        fundingGoal: need.funding_goal,
        fundingPercentage: need.funding_percentage,
      },
      community: {
        id: need.communities.id,
        name: need.communities.name,
      },
      fees: fees,
    });

  } catch (error) {
    console.error('Create payment intent error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



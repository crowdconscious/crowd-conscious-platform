import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { amount, need_id, community_id } = body;

    // Validate input
    if (!amount || !need_id || !community_id) {
      return NextResponse.json(
        { error: 'Missing required fields: amount, need_id, community_id' },
        { status: 400 }
      );
    }

    if (amount < 1) {
      return NextResponse.json(
        { error: 'Amount must be at least $1.00' },
        { status: 400 }
      );
    }

    // Calculate fees
    const sponsorshipAmount = Math.round(amount * 100); // Convert to cents
    const platformFeeRate = 0.15; // 15%
    const platformFee = Math.round(sponsorshipAmount * platformFeeRate);
    const totalAmount = sponsorshipAmount + platformFee;
    const netAmount = sponsorshipAmount; // What the community receives

    // Verify the community need exists
    const { data: need, error: needError } = await supabase
      .from('community_needs')
      .select('*, communities(*)')
      .eq('id', need_id)
      .eq('community_id', community_id)
      .single();

    if (needError || !need) {
      return NextResponse.json(
        { error: 'Community need not found' },
        { status: 404 }
      );
    }

    // Get or create brand profile
    const { data: brandProfile, error: brandError } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (brandError || !brandProfile) {
      return NextResponse.json(
        { error: 'Brand profile required. Please complete your brand setup first.' },
        { status: 400 }
      );
    }

    // Create sponsorship record
    const { data: sponsorship, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .insert({
        brand_id: brandProfile.id,
        community_id: community_id,
        need_id: need_id,
        amount: sponsorshipAmount / 100, // Store as decimal dollars
        platform_fee: platformFee / 100,
        net_amount: netAmount / 100,
        payment_status: 'pending'
      })
      .select()
      .single();

    if (sponsorshipError) {
      console.error('Sponsorship creation error:', sponsorshipError);
      return NextResponse.json(
        { error: 'Failed to create sponsorship record' },
        { status: 500 }
      );
    }

    // Create Stripe Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmount,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        sponsorship_id: sponsorship.id,
        need_id: need_id,
        community_id: community_id,
        brand_id: brandProfile.id,
        platform_fee: (platformFee / 100).toString(),
        net_amount: (netAmount / 100).toString(),
      },
      description: `Sponsorship for ${need.communities.name} - ${need.title}`,
    });

    // Update sponsorship with Stripe payment intent ID
    await supabase
      .from('sponsorships')
      .update({ stripe_payment_id: paymentIntent.id })
      .eq('id', sponsorship.id);

    return NextResponse.json({
      client_secret: paymentIntent.client_secret,
      sponsorship_id: sponsorship.id,
      amount_breakdown: {
        sponsorship_amount: sponsorshipAmount / 100,
        platform_fee: platformFee / 100,
        total_amount: totalAmount / 100
      },
      community_name: need.communities.name,
      need_title: need.title
    });

  } catch (error) {
    console.error('Payment intent creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

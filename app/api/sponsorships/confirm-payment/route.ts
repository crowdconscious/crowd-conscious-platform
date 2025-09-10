import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { retrievePaymentIntent } from '@/services/stripe';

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
    const { paymentIntentId } = body;

    if (!paymentIntentId) {
      return NextResponse.json(
        { error: 'Payment intent ID is required' },
        { status: 400 }
      );
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await retrievePaymentIntent(paymentIntentId);

    if (!paymentIntent) {
      return NextResponse.json(
        { error: 'Payment intent not found' },
        { status: 404 }
      );
    }

    // Verify the payment intent belongs to this user's sponsorship
    const sponsorshipId = paymentIntent.metadata.sponsorship_id;
    const { data: sponsorship, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .select(`
        *,
        brand_profiles!inner(user_id)
      `)
      .eq('id', sponsorshipId)
      .eq('brand_profiles.user_id', user.id)
      .single();

    if (sponsorshipError || !sponsorship) {
      return NextResponse.json(
        { error: 'Sponsorship not found or unauthorized' },
        { status: 403 }
      );
    }

    // Return payment intent status and details
    return NextResponse.json({
      paymentIntent: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        clientSecret: paymentIntent.client_secret,
      },
      sponsorship: {
        id: sponsorship.id,
        status: sponsorship.payment_status,
        amount: sponsorship.amount,
        platformFee: sponsorship.platform_fee,
        netAmount: sponsorship.net_amount,
        createdAt: sponsorship.created_at,
        completedAt: sponsorship.completed_at,
      },
    });

  } catch (error) {
    console.error('Confirm payment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



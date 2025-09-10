import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      console.error('Missing Stripe signature');
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        console.log('Payment succeeded:', paymentIntent.id);

        // Update sponsorship status
        const { error: sponsorshipError } = await supabase
          .from('sponsorships')
          .update({
            payment_status: 'completed',
            completed_at: new Date().toISOString()
          })
          .eq('stripe_payment_id', paymentIntent.id);

        if (sponsorshipError) {
          console.error('Failed to update sponsorship:', sponsorshipError);
          break;
        }

        // Get sponsorship details for updates
        const { data: sponsorship } = await supabase
          .from('sponsorships')
          .select(`
            *,
            brand_profiles(*),
            community_needs(*),
            communities(*)
          `)
          .eq('stripe_payment_id', paymentIntent.id)
          .single();

        if (sponsorship) {
          // Update community need funding
          const { error: needError } = await supabase
            .from('community_needs')
            .update({
              current_funding: sponsorship.community_needs.current_funding + sponsorship.net_amount
            })
            .eq('id', sponsorship.need_id);

          if (needError) {
            console.error('Failed to update need funding:', needError);
          }

          // Update brand profile statistics
          const { error: brandError } = await supabase
            .from('brand_profiles')
            .update({
              total_sponsored: sponsorship.brand_profiles.total_sponsored + sponsorship.amount,
              communities_supported: sponsorship.brand_profiles.communities_supported + 1
            })
            .eq('id', sponsorship.brand_id);

          if (brandError) {
            console.error('Failed to update brand stats:', brandError);
          }

          // Log the successful sponsorship
          const { error: logError } = await supabase
            .from('activity_logs')
            .insert({
              user_id: sponsorship.brand_profiles.user_id,
              action: 'sponsorship_completed',
              details: {
                sponsorship_id: sponsorship.id,
                amount: sponsorship.amount,
                community_name: sponsorship.communities?.name,
                need_title: sponsorship.community_needs.title
              }
            });

          if (logError) {
            console.error('Failed to log activity:', logError);
          }

          // TODO: Send email notifications
          // await sendBrandConfirmationEmail(sponsorship);
          // await sendCommunityNotificationEmail(sponsorship);
        }

        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        console.log('Payment failed:', paymentIntent.id);

        // Update sponsorship status
        const { error: sponsorshipError } = await supabase
          .from('sponsorships')
          .update({
            payment_status: 'failed'
          })
          .eq('stripe_payment_id', paymentIntent.id);

        if (sponsorshipError) {
          console.error('Failed to update failed sponsorship:', sponsorshipError);
        }

        // Log the failed payment
        const { data: sponsorship } = await supabase
          .from('sponsorships')
          .select('*, brand_profiles(*)')
          .eq('stripe_payment_id', paymentIntent.id)
          .single();

        if (sponsorship) {
          await supabase
            .from('activity_logs')
            .insert({
              user_id: sponsorship.brand_profiles.user_id,
              action: 'sponsorship_failed',
              details: {
                sponsorship_id: sponsorship.id,
                payment_intent_id: paymentIntent.id,
                reason: paymentIntent.last_payment_error?.message || 'Unknown error'
              }
            });
        }

        break;
      }

      case 'payment_intent.requires_action': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('Payment requires action:', paymentIntent.id);
        
        // Update status to indicate additional authentication needed
        await supabase
          .from('sponsorships')
          .update({
            payment_status: 'requires_action'
          })
          .eq('stripe_payment_id', paymentIntent.id);

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Log webhook event
    await supabase
      .from('webhook_logs')
      .insert({
        provider: 'stripe',
        event_type: event.type,
        event_id: event.id,
        processed_at: new Date().toISOString(),
        status: 'success'
      });

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook error:', error);
    
    // Log failed webhook
    const supabase = await createClient();
    await supabase
      .from('webhook_logs')
      .insert({
        provider: 'stripe',
        event_type: 'unknown',
        event_id: 'unknown',
        processed_at: new Date().toISOString(),
        status: 'error',
        error_message: error instanceof Error ? error.message : 'Unknown error'
      });

    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
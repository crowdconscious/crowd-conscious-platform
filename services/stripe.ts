import Stripe from 'stripe';

// Platform fee configuration
export const PLATFORM_FEE_PERCENTAGE = 0.15; // 15%
export const STRIPE_FEE_PERCENTAGE = 0.029; // 2.9% + $0.30
export const STRIPE_FIXED_FEE = 0.30; // $0.30

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

export interface PaymentIntentData {
  amount: number;
  currency: string;
  sponsorshipId: string;
  brandId: string;
  communityId: string;
  needId: string;
  brandEmail: string;
  communityName: string;
  needTitle: string;
}

export interface FeeCalculation {
  originalAmount: number;
  platformFee: number;
  stripeFee: number;
  netAmount: number;
  totalWithFees: number;
}

/**
 * Calculate all fees for a sponsorship payment
 */
export function calculateFees(amount: number): FeeCalculation {
  const platformFee = Math.round(amount * PLATFORM_FEE_PERCENTAGE);
  
  // Calculate Stripe fee on total amount (including platform fee)
  const totalWithPlatformFee = amount + platformFee;
  const stripeFee = Math.round(totalWithPlatformFee * STRIPE_FEE_PERCENTAGE + STRIPE_FIXED_FEE * 100);
  
  const totalWithFees = totalWithPlatformFee + stripeFee;
  const netAmount = amount; // Amount that goes to the community
  
  return {
    originalAmount: amount,
    platformFee,
    stripeFee,
    netAmount,
    totalWithFees,
  };
}

/**
 * Create a payment intent for sponsorship
 */
export async function createSponsorshipPaymentIntent(data: PaymentIntentData): Promise<Stripe.PaymentIntent> {
  try {
    const fees = calculateFees(data.amount);
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: fees.totalWithFees,
      currency: data.currency.toLowerCase(),
      metadata: {
        type: 'sponsorship',
        sponsorship_id: data.sponsorshipId,
        brand_id: data.brandId,
        community_id: data.communityId,
        need_id: data.needId,
        original_amount: data.amount.toString(),
        platform_fee: fees.platformFee.toString(),
        stripe_fee: fees.stripeFee.toString(),
        net_amount: fees.netAmount.toString(),
      },
      description: `Sponsorship: ${data.needTitle} - ${data.communityName}`,
      receipt_email: data.brandEmail,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return paymentIntent;
  } catch (error) {
    console.error('Failed to create payment intent:', error);
    throw new Error('Failed to create payment intent');
  }
}

/**
 * Retrieve a payment intent
 */
export async function retrievePaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
  try {
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch (error) {
    console.error('Failed to retrieve payment intent:', error);
    throw new Error('Failed to retrieve payment intent');
  }
}

/**
 * Confirm a payment intent
 */
export async function confirmPaymentIntent(
  paymentIntentId: string,
  paymentMethodId: string
): Promise<Stripe.PaymentIntent> {
  try {
    return await stripe.paymentIntents.confirm(paymentIntentId, {
      payment_method: paymentMethodId,
    });
  } catch (error) {
    console.error('Failed to confirm payment intent:', error);
    throw new Error('Failed to confirm payment intent');
  }
}

/**
 * Create a refund for a sponsorship payment
 */
export async function createRefund(
  paymentIntentId: string,
  amount?: number,
  reason?: string
): Promise<Stripe.Refund> {
  try {
    const refundData: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
    };

    if (amount) {
      refundData.amount = amount;
    }

    if (reason) {
      refundData.reason = reason as Stripe.RefundCreateParams.Reason;
    }

    return await stripe.refunds.create(refundData);
  } catch (error) {
    console.error('Failed to create refund:', error);
    throw new Error('Failed to create refund');
  }
}

/**
 * Get customer by email or create new one
 */
export async function getOrCreateCustomer(email: string, name?: string): Promise<Stripe.Customer> {
  try {
    // First, search for existing customer
    const existingCustomers = await stripe.customers.list({
      email: email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0];
    }

    // Create new customer
    return await stripe.customers.create({
      email: email,
      name: name,
    });
  } catch (error) {
    console.error('Failed to get or create customer:', error);
    throw new Error('Failed to get or create customer');
  }
}

/**
 * Construct webhook event from request
 */
export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string,
  endpointSecret: string
): Stripe.Event {
  try {
    return stripe.webhooks.constructEvent(payload, signature, endpointSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    throw new Error('Webhook signature verification failed');
  }
}

/**
 * Get payment method details
 */
export async function getPaymentMethod(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
  try {
    return await stripe.paymentMethods.retrieve(paymentMethodId);
  } catch (error) {
    console.error('Failed to retrieve payment method:', error);
    throw new Error('Failed to retrieve payment method');
  }
}

/**
 * Format amount for display (convert from cents)
 */
export function formatAmount(amountInCents: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}

/**
 * Convert amount to cents for Stripe
 */
export function amountToCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert amount from cents
 */
export function centsToAmount(cents: number): number {
  return cents / 100;
}

export default stripe;



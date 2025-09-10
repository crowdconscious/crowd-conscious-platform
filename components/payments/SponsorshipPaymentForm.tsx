'use client'

import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { formatAmount } from '@/services/stripe';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface PaymentFormProps {
  clientSecret: string;
  sponsorshipData: {
    id: string;
    amount: number;
    platformFee: number;
    stripeFee: number;
    totalAmount: number;
  };
  needData: {
    id: string;
    title: string;
    description: string;
    currentFunding: number;
    fundingGoal: number;
    fundingPercentage: number;
  };
  communityData: {
    id: string;
    name: string;
  };
  onSuccess: (paymentIntent: any) => void;
  onError: (error: string) => void;
}

function PaymentForm({ 
  clientSecret, 
  sponsorshipData, 
  needData, 
  communityData, 
  onSuccess, 
  onError 
}: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      onError('Stripe has not loaded yet');
      return;
    }

    setIsLoading(true);
    setPaymentStatus('processing');

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        console.error('Payment failed:', error);
        onError(error.message || 'Payment failed');
        setPaymentStatus('failed');
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        setPaymentStatus('succeeded');
        onSuccess(paymentIntent);
      } else {
        onError('Payment was not completed');
        setPaymentStatus('failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      onError('An unexpected error occurred');
      setPaymentStatus('failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Sponsorship Summary
        </h3>
        
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Community:</span>
            <span className="text-foreground font-medium">{communityData.name}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-muted-foreground">Need:</span>
            <span className="text-foreground font-medium">{needData.title}</span>
          </div>
          
          <div className="border-t border-border pt-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sponsorship Amount:</span>
              <span className="text-foreground">{formatAmount(sponsorshipData.amount)}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-muted-foreground">Platform Fee (15%):</span>
              <span className="text-foreground">{formatAmount(sponsorshipData.platformFee)}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-muted-foreground">Processing Fee:</span>
              <span className="text-foreground">{formatAmount(sponsorshipData.stripeFee)}</span>
            </div>
            
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between font-semibold">
                <span className="text-foreground">Total Amount:</span>
                <span className="text-foreground">{formatAmount(sponsorshipData.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Payment Information
          </h3>
          
          <PaymentElement 
            options={{
              layout: 'tabs',
              business: {
                name: 'Crowd Conscious'
              }
            }}
          />
        </div>

        {paymentStatus && (
          <div className={`p-4 rounded-lg text-sm ${
            paymentStatus === 'succeeded' 
              ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-200 dark:border-green-800'
              : paymentStatus === 'failed'
              ? 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800'
              : 'bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-200 dark:border-blue-800'
          }`}>
            {paymentStatus === 'processing' && 'Processing payment...'}
            {paymentStatus === 'succeeded' && 'Payment successful! Thank you for your sponsorship.'}
            {paymentStatus === 'failed' && 'Payment failed. Please try again.'}
          </div>
        )}

        <button
          type="submit"
          disabled={!stripe || isLoading || paymentStatus === 'succeeded'}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
            isLoading || paymentStatus === 'succeeded'
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80'
          }`}
        >
          {isLoading 
            ? 'Processing...' 
            : paymentStatus === 'succeeded' 
            ? 'Payment Complete' 
            : `Pay ${formatAmount(sponsorshipData.totalAmount)}`
          }
        </button>
      </form>

      <div className="mt-6 text-xs text-muted-foreground text-center">
        <p>Payments are securely processed by Stripe.</p>
        <p>Your payment information is encrypted and never stored on our servers.</p>
      </div>
    </div>
  );
}

interface SponsorshipPaymentFormProps {
  needId: string;
  amount: number;
  currency?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function SponsorshipPaymentForm({
  needId,
  amount,
  currency = 'USD',
  onSuccess,
  onCancel
}: SponsorshipPaymentFormProps) {
  const [clientSecret, setClientSecret] = useState<string>('');
  const [sponsorshipData, setSponsorshipData] = useState<any>(null);
  const [needData, setNeedData] = useState<any>(null);
  const [communityData, setCommunityData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    createPaymentIntent();
  }, [needId, amount, currency]);

  const createPaymentIntent = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/sponsorships/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          needId,
          amount,
          currency,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment intent');
      }

      setClientSecret(data.paymentIntent.clientSecret);
      setSponsorshipData(data.sponsorship);
      setNeedData(data.need);
      setCommunityData(data.community);
    } catch (error) {
      console.error('Error creating payment intent:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntent: any) => {
    try {
      // Confirm the payment with our backend
      const response = await fetch('/api/sponsorships/confirm-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id,
        }),
      });

      if (response.ok) {
        onSuccess?.();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to confirm payment');
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      setError('Payment succeeded but confirmation failed. Please contact support.');
    }
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage);
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Preparing payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 dark:bg-red-900/20 dark:border-red-800">
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
            Payment Error
          </h3>
          <p className="text-red-700 dark:text-red-300 mb-4">{error}</p>
          <div className="flex gap-3">
            <button
              onClick={createPaymentIntent}
              className="btn btn-outline"
            >
              Try Again
            </button>
            {onCancel && (
              <button
                onClick={onCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#0EA5E9',
      colorBackground: 'hsl(var(--background))',
      colorText: 'hsl(var(--foreground))',
      colorDanger: '#df1b41',
      fontFamily: 'system-ui, sans-serif',
      spacingUnit: '6px',
      borderRadius: '8px',
    },
  };

  return (
    <Elements 
      stripe={stripePromise} 
      options={{ 
        clientSecret,
        appearance 
      }}
    >
      <PaymentForm
        clientSecret={clientSecret}
        sponsorshipData={sponsorshipData}
        needData={needData}
        communityData={communityData}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
      />
    </Elements>
  );
}



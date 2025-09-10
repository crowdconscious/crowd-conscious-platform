"use client";

import React, { useState, useEffect } from 'react';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle, DollarSign } from 'lucide-react';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface SponsorshipPaymentProps {
  need: {
    id: string;
    title: string;
    description: string;
    target_amount: number;
    current_funding: number;
    community_id: string;
    community_name: string;
    core_values: string[];
  };
  amount: number;
  onSuccess?: (sponsorshipId: string) => void;
  onCancel?: () => void;
}

interface PaymentFormProps {
  clientSecret: string;
  amountBreakdown: {
    sponsorship_amount: number;
    platform_fee: number;
    total_amount: number;
  };
  communityName: string;
  needTitle: string;
  onSuccess?: (sponsorshipId: string) => void;
  onCancel?: () => void;
}

function PaymentForm({ 
  clientSecret, 
  amountBreakdown, 
  communityName, 
  needTitle, 
  onSuccess, 
  onCancel 
}: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'succeeded' | 'failed'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setPaymentStatus('processing');
    setErrorMessage('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/sponsorship-success`,
      },
      redirect: 'if_required'
    });

    if (error) {
      setErrorMessage(error.message || 'An unexpected error occurred.');
      setPaymentStatus('failed');
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      setPaymentStatus('succeeded');
      onSuccess?.(paymentIntent.metadata.sponsorship_id || '');
    }

    setIsProcessing(false);
  };

  if (paymentStatus === 'succeeded') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h3 className="text-lg font-semibold text-high-contrast">Payment Successful!</h3>
            <p className="text-medium-contrast">
              Thank you for sponsoring {communityName}. Your contribution will help make a positive impact.
            </p>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-medium-contrast">
                Sponsored: <span className="font-semibold">{needTitle}</span>
              </p>
              <p className="text-sm text-medium-contrast">
                Amount: <span className="font-semibold">${amountBreakdown.sponsorship_amount.toFixed(2)}</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <h3 className="text-lg font-semibold text-high-contrast">Payment Failed</h3>
            <Alert>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
            <div className="flex gap-2 justify-center">
              <Button onClick={() => setPaymentStatus('idle')} variant="outline">
                Try Again
              </Button>
              <Button onClick={onCancel} variant="ghost">
                Cancel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Complete Sponsorship
        </CardTitle>
        <CardDescription>
          Sponsor {needTitle} for {communityName}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Amount Breakdown */}
        <div className="bg-muted p-4 rounded-lg space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-medium-contrast">Sponsorship Amount:</span>
            <span className="font-semibold">${amountBreakdown.sponsorship_amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-medium-contrast">Platform Fee (15%):</span>
            <span className="font-semibold">${amountBreakdown.platform_fee.toFixed(2)}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-semibold">
            <span>Total:</span>
            <span>${amountBreakdown.total_amount.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <PaymentElement 
            options={{
              layout: 'tabs'
            }}
          />
          
          {errorMessage && (
            <Alert>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={!stripe || !elements || isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay $${amountBreakdown.total_amount.toFixed(2)}`
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SponsorshipPayment({ 
  need, 
  amount, 
  onSuccess, 
  onCancel 
}: SponsorshipPaymentProps) {
  const [clientSecret, setClientSecret] = useState<string>('');
  const [amountBreakdown, setAmountBreakdown] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const createPaymentIntent = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          need_id: need.id,
          community_id: need.community_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment intent');
      }

      setClientSecret(data.client_secret);
      setAmountBreakdown(data.amount_breakdown);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    createPaymentIntent();
  }, [amount, need.id, need.community_id]);

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="text-medium-contrast">Setting up payment...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <h3 className="text-lg font-semibold text-high-contrast">Setup Failed</h3>
            <Alert>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <div className="flex gap-2 justify-center">
              <Button onClick={createPaymentIntent} variant="outline">
                Try Again
              </Button>
              <Button onClick={onCancel} variant="ghost">
                Cancel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!clientSecret || !amountBreakdown) {
    return null;
  }

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: 'stripe',
    },
  };

  return (
    <div className="space-y-6">
      {/* Need Summary */}
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-lg">{need.title}</CardTitle>
          <CardDescription>{need.community_name}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-medium-contrast mb-4">{need.description}</p>
          <div className="flex gap-2 flex-wrap mb-4">
            {need.core_values.map((value) => (
              <Badge key={value} variant="outline" className={`badge-${value.replace('_', '-')}`}>
                {value.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Badge>
            ))}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Target:</span>
              <span className="font-semibold">${need.target_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Current:</span>
              <span className="font-semibold">${need.current_funding.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Your Sponsorship:</span>
              <span className="font-semibold text-primary">${amount.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Form */}
      <Elements options={options} stripe={stripePromise}>
        <PaymentForm
          clientSecret={clientSecret}
          amountBreakdown={amountBreakdown}
          communityName={need.community_name}
          needTitle={need.title}
          onSuccess={onSuccess}
          onCancel={onCancel}
        />
      </Elements>
    </div>
  );
}



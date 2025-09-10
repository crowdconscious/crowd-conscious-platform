'use client';

import { useState } from 'react';
import SponsorshipPayment from '@/components/shared/sponsorship-payment';

export default function TestStripePage() {
  const [showPayment, setShowPayment] = useState(false);
  const [amount, setAmount] = useState(100);

  const mockNeed = {
    id: "test-need-123",
    title: "Clean Water Initiative", 
    description: "Provide clean water access to 500 families in the community",
    target_amount: 5000,
    current_funding: 1200,
    community_id: "test-community-123",
    community_name: "Green Valley Community",
    core_values: ["clean_water", "safe_cities"]
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-foreground">
          Stripe Payment Integration Test
        </h1>
        
        {!showPayment ? (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4 text-foreground">
                Test Community Need
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Title:</strong> {mockNeed.title}
                </div>
                <div>
                  <strong>Community:</strong> {mockNeed.community_name}
                </div>
                <div>
                  <strong>Target:</strong> ${mockNeed.target_amount}
                </div>
                <div>
                  <strong>Current Funding:</strong> ${mockNeed.current_funding}
                </div>
                <div className="md:col-span-2">
                  <strong>Description:</strong> {mockNeed.description}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4 text-blue-900 dark:text-blue-100">
                Sponsorship Amount
              </h3>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                  min="1"
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-950 dark:text-gray-50"
                  placeholder="Enter amount"
                />
                <span className="text-muted-foreground">USD</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Platform fee (15%): ${(amount * 0.15).toFixed(2)} | Total: ${(amount * 1.15).toFixed(2)}
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowPayment(true)}
                disabled={amount < 1}
                className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sponsor This Need
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="border border-gray-300 dark:border-gray-600 text-gray-950 dark:text-gray-50 px-6 py-3 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-800"
              >
                Back to Home
              </button>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                📝 Test Information
              </h4>
              <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
                <li>• Use test card: <code>4242424242424242</code></li>
                <li>• Any future expiry date and any 3-digit CVC</li>
                <li>• This will create a real Stripe Payment Intent but won't charge real money</li>
                <li>• Check the browser console for payment status</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <button
              onClick={() => setShowPayment(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              ← Back to Details
            </button>
            
            <SponsorshipPayment
              need={mockNeed}
              amount={amount}
              onSuccess={(sponsorshipId) => {
                console.log('Payment successful:', sponsorshipId);
                alert(`Payment successful! Sponsorship ID: ${sponsorshipId}`);
                setShowPayment(false);
              }}
              onCancel={() => {
                console.log('Payment cancelled');
                setShowPayment(false);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

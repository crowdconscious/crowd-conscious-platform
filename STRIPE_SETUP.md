# Stripe Payment Integration Setup

## Environment Variables Required

Add these to your `.env.local` file:

```env
# Stripe Secret Key (get from Stripe Dashboard > API keys)
STRIPE_SECRET_KEY=sk_test_your_secret_key_here

# Stripe Publishable Key (get from Stripe Dashboard > API keys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here

# Stripe Webhook Secret (get from Stripe Dashboard > Webhooks)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## Stripe Dashboard Setup

### 1. Get API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Copy your **Publishable key** → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. Copy your **Secret key** → `STRIPE_SECRET_KEY`

### 2. Configure Webhook

1. Go to [Stripe Webhooks](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. Set endpoint URL: `https://yourapp.com/api/webhooks/stripe`
4. Select these events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.requires_action`
5. Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET`

## Testing Locally

### 1. Install Stripe CLI

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Or download from https://github.com/stripe/stripe-cli/releases
```

### 2. Login to Stripe

```bash
stripe login
```

### 3. Forward webhooks to local development

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This will give you a webhook secret starting with `whsec_` - use this for `STRIPE_WEBHOOK_SECRET` in development.

## Test Payment Flow

### 1. Use Test Card Numbers

- **Success**: `4242424242424242`
- **Decline**: `4000000000000002`
- **Requires 3D Secure**: `4000002760003184`

Use any future expiry date and any 3-digit CVC.

### 2. Test the Flow

1. Navigate to a community need
2. Click "Sponsor This Need"
3. Enter an amount
4. Use test card `4242424242424242`
5. Complete payment
6. Check Stripe Dashboard for payment
7. Check your database for updated sponsorship

## Database Tables

The following tables are required (should be created by migration):

- `brand_profiles` - Brand information
- `sponsorships` - Sponsorship records
- `activity_logs` - Activity tracking
- `webhook_logs` - Webhook event logging

## API Endpoints

- `POST /api/create-payment-intent` - Creates Stripe payment intent
- `POST /api/webhooks/stripe` - Handles Stripe webhook events

## Component Usage

```tsx
import SponsorshipPayment from "@/components/sponsorship-payment";

<SponsorshipPayment
  need={{
    id: "need-id",
    title: "Clean Water Initiative",
    description: "Provide clean water...",
    target_amount: 5000,
    current_funding: 1200,
    community_id: "community-id",
    community_name: "Green Valley",
    core_values: ["clean_water", "safe_cities"],
  }}
  amount={100}
  onSuccess={(sponsorshipId) => {
    console.log("Payment successful:", sponsorshipId);
  }}
  onCancel={() => {
    console.log("Payment cancelled");
  }}
/>;
```

## Security Notes

- Never expose `STRIPE_SECRET_KEY` in client-side code
- Always validate webhook signatures
- Use HTTPS in production
- Implement proper error handling
- Log all payment events for auditing

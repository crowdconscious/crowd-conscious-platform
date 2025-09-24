# 💳📧 STRIPE & SENDGRID SETUP GUIDE

## 🎯 OVERVIEW

This guide covers setting up Stripe for payments and SendGrid for emails in your Crowd Conscious platform.

---

## 💳 STRIPE SETUP

### Step 1: Create Stripe Account

1. **Sign up** at [stripe.com](https://stripe.com)
2. **Verify email** and complete account setup
3. **Activate payments** (provide business details)

### Step 2: Get API Keys

**In Stripe Dashboard:**

1. Go to **Developers → API keys**
2. Copy your keys:

   ```env
   # Test keys (for development)
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...

   # Live keys (for production)
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   ```

### Step 3: Setup Webhooks (Important for Production)

**Create Webhook Endpoint:**

1. Go to **Developers → Webhooks**
2. Click **Add endpoint**
3. **Endpoint URL**: `https://yourdomain.com/api/stripe/webhook`
4. **Events to send**:
   ```
   payment_intent.succeeded
   payment_intent.payment_failed
   charge.dispute.created
   invoice.payment_succeeded
   customer.subscription.deleted
   ```
5. **Copy webhook secret**:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

### Step 4: Test Payment Flow

**Test Cards for Development:**

```bash
# Success
4242 4242 4242 4242

# Declined
4000 0000 0000 0002

# Insufficient funds
4000 0000 0000 9995

# Requires authentication
4000 0000 0000 3220
```

### Step 5: Verify Integration

**Test in your app:**

1. Create sponsorship payment
2. Use test card number
3. Verify payment success
4. Check Stripe dashboard for transaction

---

## 📧 SENDGRID SETUP

### Step 1: Create SendGrid Account

1. **Sign up** at [sendgrid.com](https://sendgrid.com)
2. **Choose plan** (Free tier: 100 emails/day)
3. **Verify email** and complete setup

### Step 2: Get API Key

**In SendGrid Dashboard:**

1. Go to **Settings → API Keys**
2. Click **Create API Key**
3. **Name**: `crowd-conscious-production`
4. **Permissions**: `Full Access` (or `Mail Send` only)
5. **Copy API key**:
   ```env
   SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxx
   ```

### Step 3: Verify Sender Identity

**Single Sender Verification:**

1. Go to **Settings → Sender Authentication**
2. Click **Verify a Single Sender**
3. Fill out form with your details:
   ```
   From Email: noreply@yourdomain.com
   From Name: Crowd Conscious Platform
   Reply To: support@yourdomain.com
   ```
4. **Check email** and click verification link

**OR Domain Authentication (Recommended for Production):**

1. Go to **Settings → Sender Authentication**
2. Click **Authenticate Your Domain**
3. Add DNS records to your domain provider
4. Verify domain ownership

### Step 4: Create Email Templates

**Welcome Email Template:**

1. Go to **Email API → Dynamic Templates**
2. Click **Create Template**
3. **Template Name**: `Welcome to Crowd Conscious`
4. **Add Version** with this content:
   ```html
   <h1>Welcome to Crowd Conscious, {{name}}!</h1>
   <p>Thank you for joining our community-driven platform.</p>
   <p>You can now:</p>
   <ul>
     <li>Create and join sustainable communities</li>
     <li>Discover sponsorship opportunities</li>
     <li>Make a positive impact</li>
   </ul>
   <a href="{{platform_url}}">Get Started</a>
   ```
5. **Copy Template ID**:
   ```env
   SENDGRID_TEMPLATE_WELCOME=d-xxxxxxxxxx
   ```

**Password Reset Template:**

1. Create another template: `Password Reset`
2. **Content**:
   ```html
   <h1>Reset Your Password</h1>
   <p>Hi {{name}},</p>
   <p>Click the link below to reset your password:</p>
   <a href="{{reset_url}}">Reset Password</a>
   <p>This link expires in 1 hour.</p>
   ```
3. **Copy Template ID**:
   ```env
   SENDGRID_TEMPLATE_RESET=d-xxxxxxxxxx
   ```

### Step 5: Test Email Sending

**Send Test Email:**

```bash
# Test with curl
curl -X POST https://api.sendgrid.com/v3/mail/send \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "personalizations": [{"to": [{"email": "test@example.com"}]}],
    "from": {"email": "noreply@yourdomain.com"},
    "subject": "Test Email",
    "content": [{"type": "text/plain", "value": "This is a test email."}]
  }'
```

---

## 🔧 INTEGRATION IN YOUR APP

### Environment Variables Summary

**Complete .env.local for development:**

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-maps-key

# Stripe (Test Mode)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_test_...

# SendGrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
SENDGRID_TEMPLATE_WELCOME=d-xxxxxxxxxx
SENDGRID_TEMPLATE_RESET=d-xxxxxxxxxx
```

**Production environment (Vercel):**

```env
# Same as above but with live keys:
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_live_...
```

### API Route Examples

**Stripe Payment Intent (`app/api/stripe/payment-intent/route.ts`):**

```typescript
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const { amount, currency = "usd" } = await request.json();

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100, // Convert to cents
    currency,
    metadata: {
      platform: "crowd-conscious",
    },
  });

  return Response.json({
    clientSecret: paymentIntent.client_secret,
  });
}
```

**SendGrid Email (`app/api/email/send/route.ts`):**

```typescript
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function POST(request: Request) {
  const { to, templateId, dynamicTemplateData } = await request.json();

  const msg = {
    to,
    from: process.env.EMAIL_FROM!,
    templateId,
    dynamicTemplateData,
  };

  await sgMail.send(msg);
  return Response.json({ success: true });
}
```

---

## 🧪 TESTING CHECKLIST

### Stripe Testing

- [ ] Payment intent creation works
- [ ] Test card payments succeed
- [ ] Test card declines handled
- [ ] Webhook events received
- [ ] Payment confirmation emails sent

### SendGrid Testing

- [ ] API connection successful
- [ ] Single email sends
- [ ] Template emails render correctly
- [ ] Dynamic data populates
- [ ] Delivery reports show success

### Integration Testing

- [ ] User registration sends welcome email
- [ ] Password reset sends email with link
- [ ] Sponsorship payment triggers confirmation email
- [ ] Failed payments send notification
- [ ] Admin notifications work

---

## 🚨 SECURITY CONSIDERATIONS

### Stripe Security

- ✅ **Never expose secret keys** in frontend code
- ✅ **Use webhook signatures** to verify authenticity
- ✅ **Validate amounts** server-side
- ✅ **Log all transactions** for audit trail

### SendGrid Security

- ✅ **Restrict API key permissions** to Mail Send only
- ✅ **Validate email addresses** before sending
- ✅ **Rate limit email sending** to prevent abuse
- ✅ **Monitor delivery rates** and bounces

### General Security

- ✅ **Use HTTPS everywhere**
- ✅ **Validate all inputs** server-side
- ✅ **Store sensitive data** in environment variables
- ✅ **Monitor for suspicious activity**

---

## 📊 MONITORING & MAINTENANCE

### Stripe Monitoring

- **Dashboard**: Monitor payments, disputes, chargebacks
- **Webhooks**: Ensure 100% delivery rate
- **Radar**: Use fraud detection tools
- **Reports**: Review transaction patterns

### SendGrid Monitoring

- **Activity Feed**: Monitor email delivery
- **Statistics**: Track open rates, bounces
- **Suppressions**: Manage unsubscribes
- **Reputation**: Monitor sender score

---

## 🎯 PRODUCTION READINESS

**Before going live:**

- [ ] Switch to live Stripe keys
- [ ] Verify domain authentication for SendGrid
- [ ] Test end-to-end payment and email flow
- [ ] Set up monitoring alerts
- [ ] Document incident response procedures

**✅ Your payment and email systems are now production-ready!**

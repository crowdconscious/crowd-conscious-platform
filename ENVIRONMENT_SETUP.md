# Environment Setup Guide

## Required Environment Variables

Create a `.env.local` file in your project root with the following variables:

### 1. Supabase Configuration

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

**How to get these values:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to Settings → API
4. Copy the Project URL and anon public key

### 2. Google Maps API Key

```env
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

**How to get Google Maps API Key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API
4. Go to Credentials → Create Credentials → API Key
5. Restrict the API key to your domain for security

### 3. Stripe Configuration (Optional - for payments)

```env
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
```

**How to get Stripe keys:**
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Go to Developers → API keys
3. Copy the publishable key (starts with pk_)

## Security Notes

- Never commit your actual `.env.local` file to version control
- Use environment-specific keys (development vs production)
- Regularly rotate your API keys
- Set up proper domain restrictions for Google Maps API

## Testing Your Setup

After setting up the environment variables:

1. Restart your development server
2. Check the browser console for any API key errors
3. Test the map functionality
4. Verify Supabase connection in Network tab
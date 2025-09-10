# SendGrid Email Setup Guide

## 1. Create SendGrid Account

1. Go to [SendGrid.com](https://sendgrid.com) and sign up for a free account
2. Verify your email address
3. Complete the SendGrid setup process

## 2. Get Your API Key

1. Log into your SendGrid dashboard
2. Go to **Settings** → **API Keys**
3. Click **"Create API Key"**
4. Choose **"Full Access"** or **"Restricted Access"** with Mail Send permissions
5. Name it something like "Crowd Conscious Admin Notifications"
6. Copy the API key (you won't see it again!)

## 3. Set Up Sender Identity

1. Go to **Settings** → **Sender Authentication**
2. Choose either:
   - **Single Sender Verification** (easier, for single email)
   - **Domain Authentication** (better for production)

### Option A: Single Sender (Quick Setup)

1. Click **"Verify a Single Sender"**
2. Fill in your details:
   - **From Name**: Crowd Conscious Admin
   - **From Email**: admin@yourdomain.com (or your verified email)
   - **Reply To**: same email
   - **Company**: Crowd Conscious
3. Verify the email when SendGrid sends it

## 4. Add to Environment Variables

Add these to your `.env.local` file:

```bash
# Email Configuration
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=SG.your_api_key_here
SENDGRID_FROM_EMAIL=admin@yourdomain.com
```

## 5. Test Your Setup

After adding the environment variables, you can test by:

1. **Restart your Next.js server**: `npm run dev`
2. **Test in admin dashboard**:
   - Go to `/admin`
   - Try updating a user status
   - Check the console for email confirmation logs

## 6. Production Considerations

For production:

- Set up **Domain Authentication** instead of single sender
- Use a custom domain (e.g., `noreply@crowdconscious.com`)
- Monitor your sending reputation
- Set up event webhooks for delivery tracking

## 7. Environment Variable Reference

```bash
# Required
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=SG.your_actual_api_key_here
SENDGRID_FROM_EMAIL=admin@yourdomain.com

# Optional (for development)
EMAIL_PROVIDER=console  # This will just log emails to console
```

## Troubleshooting

- **"Forbidden" errors**: Check your API key permissions
- **"Unauthorized" errors**: Verify your API key is correct
- **"Sender not verified"**: Complete sender authentication
- **No emails received**: Check spam folder and SendGrid activity logs

# Database Setup Guide

## 1. Prerequisites

Make sure you have:

- A Supabase project created at [supabase.com](https://supabase.com)
- Your Supabase project URL and anon key
- Access to the Supabase SQL Editor or CLI

## 2. Environment Variables

First, ensure your `.env.local` file contains:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 3. Database Schema Setup

### Option A: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase/migrations/20241201000000_create_admin_schema.sql`
4. Click "Run" to execute the migration

### Option B: Using Supabase CLI

1. Install Supabase CLI: `npm install -g supabase`
2. Login: `supabase login`
3. Link your project: `supabase link --project-ref your-project-ref`
4. Run migration: `supabase db push`

## 4. Verify Installation

After running the migration, you should see these tables in your database:

- `users` - User profiles with admin roles
- `businesses` - Business listings and management
- `communities` - Community groups
- `flagged_content` - Content moderation system
- `admin_actions_log` - Admin audit trail
- `analytics_events` - User behavior tracking
- `revenue_records` - Financial tracking

## 5. Create Your First Admin User

You can either:

### Option A: Sign up through the app and manually update

1. Create an account through your app
2. In Supabase SQL Editor, run:

```sql
UPDATE public.users
SET user_role = 'platform_admin'
WHERE email = 'your-email@example.com';
```

### Option B: Use the demo admin (for testing only)

- Email: `admin@crowdconscious.com`
- You'll need to create this user in Supabase Auth and it will automatically get admin privileges

## 6. Testing the Admin Dashboard

1. Start your Next.js app: `npm run dev`
2. Navigate to `/admin`
3. You should be redirected to login if not authenticated
4. After login with an admin account, you should see the admin dashboard with real data

## 7. Email Configuration (Optional)

To enable email notifications, add one of these to your `.env.local`:

### SendGrid

```bash
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

### Mailgun

```bash
EMAIL_PROVIDER=mailgun
MAILGUN_API_KEY=your_mailgun_api_key
MAILGUN_DOMAIN=yourdomain.com
MAILGUN_FROM_EMAIL=noreply@yourdomain.com
```

### Console (for development)

```bash
EMAIL_PROVIDER=console
```

## 8. Troubleshooting

If you encounter issues:

1. **RLS Errors**: Make sure your user has the correct role in the `users` table
2. **Connection Issues**: Verify your Supabase URL and keys are correct
3. **Permission Errors**: Check that RLS policies are properly created
4. **Missing Data**: The migration includes demo data for testing

## Next Steps

Once the database is set up:

1. ✅ **Admin Dashboard** - Fully functional with real data
2. ✅ **User Management** - Create, suspend, and manage users
3. ✅ **Business Oversight** - Review and approve business listings
4. ✅ **Content Moderation** - Handle flagged content
5. ✅ **Analytics** - View platform metrics and user behavior
6. ✅ **Email Notifications** - Automated admin communications

Your admin dashboard is now ready for production use!

# Sponsorship Request System Setup

## Overview
The sponsorship request system allows brands to submit sponsorship requests to communities, and enables communities to review and vote on these requests democratically.

## Database Setup Required

The system requires the `sponsorship_requests` table and related functions to be created in your Supabase database.

### Method 1: Supabase Dashboard (Recommended)

1. **Go to your Supabase Dashboard**
   - Navigate to [Supabase Dashboard](https://supabase.com/dashboard)
   - Select your project

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Migration**
   - Copy the entire contents of: `supabase/migrations/20250911000000_create_sponsorship_requests.sql`
   - Paste it into the SQL editor
   - Click "Run" to execute

4. **Verify Setup**
   - You should see a success message
   - The table `sponsorship_requests` should now exist
   - Refresh your application to start using the feature

### Method 2: Supabase CLI (If Available)

```bash
# If you have Supabase CLI installed
supabase db reset
# or
supabase migration up
```

## What Gets Created

The migration creates:

### Tables
- `sponsorship_requests` - Main table for storing sponsorship requests
- `community_sponsorship_requests` - View for easy data access

### Functions
- `vote_on_sponsorship_request()` - Handle community voting
- `update_sponsorship_requests_updated_at()` - Auto-update timestamps

### Security
- Row Level Security (RLS) policies
- Community member access controls
- Brand owner permissions

## Features Enabled

Once setup is complete, you'll have:

✅ **Brand Sponsorship Submission**
- Brands can submit sponsorship requests via the brand portal
- Requests are saved to the database with detailed information

✅ **Community Review System**
- New "Sponsorship Requests" tab in community pages
- Community members can vote to approve/reject requests
- Community founders/admins can directly approve/reject

✅ **Democratic Voting**
- 3 community votes required for approval/rejection
- Real-time vote counting and status updates
- 7-day review deadline for each request

✅ **Financial Transparency**
- Clear breakdown of proposed amount, platform fee, and net amount
- Currency support and proper financial calculations

## Troubleshooting

### Error: "Failed to fetch sponsorship requests"
- This means the database table hasn't been created yet
- Follow the setup instructions above
- Refresh the page after running the migration

### Error: "Permission denied"
- Check that RLS policies were created correctly
- Ensure the user is a member of the community
- Verify user authentication is working

### Error: "Function does not exist"
- Re-run the complete migration file
- Make sure all SQL statements executed successfully

## Testing the System

1. **As a Brand:**
   - Go to Brand Portal → Community Needs
   - Click "Sponsor Now" on any need
   - Fill out and submit the sponsorship form
   - You should see a success message

2. **As a Community Member:**
   - Go to the community page
   - Click on "Sponsorship Requests" tab
   - You should see the submitted request
   - Try voting to approve/reject

3. **As a Community Leader:**
   - Same as above, but you'll also see "Leader Approve/Reject" buttons
   - These allow direct approval without waiting for votes

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify the migration completed successfully in Supabase
3. Ensure your user has the correct permissions
4. Check that the community membership is properly set up

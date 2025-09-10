# User Flow Tests

## Overview

This directory contains integration tests for the Crowd Conscious platform user flows.

## Test Files

- `user-flow.test.ts` - Comprehensive user journey testing

## Running Tests

### Prerequisites

1. Make sure your `.env.local` file has the required Supabase credentials:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

2. Ensure your Supabase database is running and accessible

### Run the User Flow Test

```bash
# Run the complete user flow test
npm run test:user-flow

# Or run directly with tsx
npx tsx test/user-flow.test.ts
```

## What the Test Does

The user flow test verifies:

1. **User Registration**: Creates a new user with email/password
2. **Profile Creation**: Checks if profile is auto-created or creates manually
3. **Profile Updates**: Tests updating user information
4. **Dashboard Data**: Verifies dashboard queries return correct data
5. **Cleanup**: Removes test data after completion

## Console Output

The test provides detailed console logs showing:

- User ID creation
- Profile existence verification
- Data consistency checks
- Dashboard routing logic
- Community membership status

## Expected Output

```
🚀 Starting User Flow Tests...

📝 Test 1: User Sign Up
========================
📧 Attempting to sign up user: test.user.abc123@crowdconscious.test
✅ User created successfully
   User ID: 12345678-1234-1234-1234-123456789abc
   Email: test.user.abc123@crowdconscious.test
   Auth confirmed: No

👤 Test 2: Profile Creation
===========================
🔍 Checking if profile exists for user: 12345678-1234-1234-1234-123456789abc
✅ Profile found automatically
   Profile ID: 12345678-1234-1234-1234-123456789abc
   User Type: individual
   Full Name: Test User Flow
   Created At: 2024-01-01T00:00:00.000Z

... and so on
```

## Troubleshooting

- **Missing Environment Variables**: Ensure `.env.local` has correct Supabase credentials
- **Database Connection**: Check if Supabase database is accessible
- **Permission Errors**: Verify service role key has admin permissions
- **Profile Creation**: If profiles aren't auto-created, the test will create them manually

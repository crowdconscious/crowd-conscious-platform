-- Fix legacy user types in the database
-- Run this in your Supabase SQL Editor

-- 1. Check current user types
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type;

-- 2. Update legacy 'pro' and 'premium' users to appropriate types
-- Set your account (the main admin) to admin
UPDATE profiles 
SET user_type = 'admin' 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- 3. Update any 'pro' or 'premium' users to 'individual' (or 'admin' if they should be admins)
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type IN ('pro', 'premium', 'free');

-- 4. Update any null user_types to 'individual'
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type IS NULL;

-- 5. Verify the cleanup
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type
ORDER BY user_type;


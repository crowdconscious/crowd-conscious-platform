-- Debug script to understand the current database state
-- Run this in Supabase SQL Editor

-- 1. Check what user types currently exist
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type
ORDER BY user_type;

-- 2. Check the current check constraint on profiles table
SELECT conname, consrc 
FROM pg_constraint 
WHERE conrelid = 'profiles'::regclass 
AND contype = 'c';

-- 3. Get the table structure
\d profiles;

-- 4. Check a few sample profiles to see the data
SELECT id, full_name, email, user_type 
FROM profiles 
ORDER BY created_at DESC 
LIMIT 10;

-- 5. Find your specific profile
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- 6. Check for any profiles with null or invalid user_type
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE user_type IS NULL 
   OR user_type NOT IN ('individual', 'brand', 'admin');


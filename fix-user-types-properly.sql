-- Fix user types and constraints properly
-- Run this in Supabase SQL Editor step by step

-- STEP 1: First, let's see what we're working with
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type
ORDER BY user_type;

-- STEP 2: Drop the existing check constraint (if it exists)
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

-- STEP 3: Update your specific account to admin first
UPDATE profiles 
SET user_type = 'admin' 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- STEP 4: Update all legacy user types to appropriate new types
-- Convert 'pro' and 'premium' to 'individual' (or specific ones to admin if needed)
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type IN ('pro', 'premium', 'free');

-- STEP 5: Handle any null user_types
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type IS NULL;

-- STEP 6: Handle any other unexpected user types
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type NOT IN ('individual', 'brand', 'admin');

-- STEP 7: Add the new, correct check constraint
ALTER TABLE profiles 
ADD CONSTRAINT profiles_user_type_check 
CHECK (user_type IN ('individual', 'brand', 'admin'));

-- STEP 8: Verify the changes
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type
ORDER BY user_type;

-- STEP 9: Check your account specifically
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';


-- FINAL DATABASE FIX - Run these commands ONE BY ONE in Supabase SQL Editor
-- This will fix the user_type constraint issue and set up your admin access

-- Step 1: Check what we're working with
SELECT 'Current user types:' as step;
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type 
ORDER BY user_type;

-- Step 2: Check constraints on the profiles table
SELECT 'Current constraints:' as step;
SELECT conname as constraint_name, consrc as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'profiles'::regclass 
AND contype = 'c';

-- Step 3: Drop the problematic constraint
SELECT 'Dropping constraint...' as step;
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

-- Step 4: Check your current profile
SELECT 'Your current profile:' as step;
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Step 5: Update your profile to admin (THIS IS THE KEY STEP)
SELECT 'Setting your account to admin...' as step;
UPDATE profiles 
SET user_type = 'admin' 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Step 6: Clean up legacy user types
SELECT 'Cleaning up legacy user types...' as step;

-- Update pro users to individual (except your account which is now admin)
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type = 'pro' 
AND id != '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Update premium users to individual
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type = 'premium';

-- Update free users to individual
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type = 'free';

-- Update null user_types to individual
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type IS NULL;

-- Update any other weird user types to individual
UPDATE profiles 
SET user_type = 'individual' 
WHERE user_type NOT IN ('admin', 'brand', 'individual');

-- Step 7: Add the correct constraint back
SELECT 'Adding correct constraint...' as step;
ALTER TABLE profiles 
ADD CONSTRAINT profiles_user_type_check 
CHECK (user_type IN ('individual', 'brand', 'admin'));

-- Step 8: Final verification
SELECT 'FINAL RESULTS:' as step;
SELECT user_type, COUNT(*) as count 
FROM profiles 
GROUP BY user_type 
ORDER BY user_type;

-- Step 9: Verify your admin account specifically
SELECT 'Your admin profile:' as step;
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

SELECT 'Database fix complete! You should now be able to access /admin' as final_message;


-- Safe step-by-step approach to fix user types
-- Run each command ONE AT A TIME in Supabase SQL Editor

-- Command 1: Check current state
SELECT user_type, COUNT(*) as count FROM profiles GROUP BY user_type ORDER BY user_type;

-- Command 2: Check constraints
SELECT conname FROM pg_constraint WHERE conrelid = 'profiles'::regclass AND contype = 'c';

-- Command 3: Drop the constraint temporarily
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

-- Command 4: Update your account to admin (replace the ID with your actual ID)
UPDATE profiles SET user_type = 'admin' WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Command 5: Check if your account was updated
SELECT id, full_name, email, user_type FROM profiles WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Command 6: Update pro users
UPDATE profiles SET user_type = 'individual' WHERE user_type = 'pro';

-- Command 7: Update premium users  
UPDATE profiles SET user_type = 'individual' WHERE user_type = 'premium';

-- Command 8: Update free users
UPDATE profiles SET user_type = 'individual' WHERE user_type = 'free';

-- Command 9: Update null user types
UPDATE profiles SET user_type = 'individual' WHERE user_type IS NULL;

-- Command 10: Add the new constraint back
ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check CHECK (user_type IN ('individual', 'brand', 'admin'));

-- Command 11: Final verification
SELECT user_type, COUNT(*) as count FROM profiles GROUP BY user_type ORDER BY user_type;


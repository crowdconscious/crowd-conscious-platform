-- Update your profile to admin status
-- Run this in your Supabase SQL Editor

UPDATE profiles 
SET user_type = 'admin' 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Verify the update
SELECT id, full_name, email, user_type 
FROM profiles 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Also check if there are any other profiles that should be admin
SELECT id, full_name, email, user_type 
FROM profiles 
ORDER BY created_at;


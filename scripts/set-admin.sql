-- Script to make a user an admin
-- Replace 'YOUR_USER_ID' with your actual auth user ID

-- First, check if you exist in profiles
SELECT id, email, user_type FROM profiles WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Update your user_type to admin
UPDATE profiles 
SET user_type = 'admin' 
WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

-- Add to platform_admins table if it exists
INSERT INTO platform_admins (user_id) 
VALUES ('67685737-d9b2-4ca7-8ed8-6349c79a3dda')
ON CONFLICT (user_id) DO NOTHING;

-- Verify the changes
SELECT id, email, user_type FROM profiles WHERE id = '67685737-d9b2-4ca7-8ed8-6349c79a3dda';

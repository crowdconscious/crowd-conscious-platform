-- AUTHENTICATION DEBUG - Find out why auth.uid() is null
-- Run this in Supabase SQL editor

-- 1. Check if auth functions work at all
SELECT 
    'Auth Function Test' as test_type,
    auth.uid() as auth_uid_result,
    auth.role() as auth_role_result,
    current_user as postgres_user;

-- 2. Look for communities without filtering by auth (find your community)
SELECT 
    'All Communities' as test_type,
    id,
    name,
    creator_id,
    created_at
FROM communities 
ORDER BY created_at DESC
LIMIT 5;

-- 3. Check if there are any users in auth.users
SELECT 
    'Auth Users Count' as test_type,
    count(*) as total_auth_users,
    'Users in auth.users table' as note
FROM auth.users;

-- 4. Show first few auth users (to see structure)
SELECT 
    'Auth Users Sample' as test_type,
    id,
    email,
    created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 3;

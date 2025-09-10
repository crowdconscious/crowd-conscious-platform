-- Check current RLS policies and table structure for communities
-- Run this in Supabase SQL Editor to see current state

-- 1. Check if RLS is enabled
SELECT schemaname, tablename, rowsecurity
FROM pg_tables 
WHERE tablename = 'communities' AND schemaname = 'public';

-- 2. List all current policies on communities table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'communities' AND schemaname = 'public'
ORDER BY policyname;

-- 3. Check communities table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'communities' AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Test if a user can insert into communities (replace YOUR_USER_ID)
-- This will show what the issue is
-- SELECT 'Testing insert permission...' as test;
-- INSERT INTO public.communities (name, description, creator_id, core_values, member_count, is_active)
-- VALUES ('Test Community', 'Test Description', auth.uid(), ARRAY['clean_air', 'clean_water', 'safe_cities'], 1, true)
-- RETURNING id, name, creator_id;

-- 5. Check if user has a profile (this might be the real issue)
SELECT 'Current user ID:' as info, auth.uid() as user_id;

-- Check if user exists in profiles table
SELECT 'Profile exists:' as info, EXISTS(
  SELECT 1 FROM public.profiles WHERE id = auth.uid()
) as profile_exists;

-- Show user's profile if it exists
SELECT id, email, user_type, full_name, created_at
FROM public.profiles 
WHERE id = auth.uid();

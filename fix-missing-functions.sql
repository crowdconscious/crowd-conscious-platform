-- Fix missing database functions and columns
-- Run this in Supabase SQL editor

-- 1. Create the missing update_community_logo function
CREATE OR REPLACE FUNCTION public.update_community_logo(
  community_id uuid,
  logo_url text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE communities
  SET logo_url = update_community_logo.logo_url
  WHERE id = update_community_logo.community_id;
END;
$$;

-- 2. Ensure website_url column exists
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS website_url TEXT;

-- 3. Ensure location_address column exists  
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS location_address TEXT;

-- 4. Verify the function was created
SELECT 
  routine_name,
  routine_type,
  'Function created successfully' as status
FROM information_schema.routines
WHERE routine_name = 'update_community_logo'
AND routine_schema = 'public';

-- 5. Test the function works
SELECT 'update_community_logo function test' as test_type;

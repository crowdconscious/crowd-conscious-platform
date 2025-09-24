-- COMPLETE DATABASE DIAGNOSIS
-- This will show us exactly what exists and what's missing

-- 1. Show ALL columns in communities table
SELECT 'COMMUNITIES TABLE COLUMNS' as info, column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name = 'communities'
ORDER BY ordinal_position;

-- 2. Check if required functions exist
SELECT 'FUNCTIONS CHECK' as info, routine_name, routine_type
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('update_community_logo', 'handle_community_creation');

-- 3. Check storage buckets
SELECT 'STORAGE BUCKETS' as info, name, public, file_size_limit
FROM storage.buckets 
WHERE name IN ('community-logos', 'community-content');

-- 4. Test a simple community update (using your user ID and a real community)
-- First, let's see your communities
SELECT 'YOUR COMMUNITIES' as info, id, name, creator_id, 
       COALESCE(website_url, 'MISSING') as website_url,
       COALESCE(location_address, 'MISSING') as location_address,
       COALESCE(logo_url, 'MISSING') as logo_url
FROM communities 
WHERE creator_id = auth.uid()
LIMIT 3;

-- 5. Check your user authentication
SELECT 'AUTH CHECK' as info, auth.uid() as your_user_id;

-- 6. Check community stakeholders for your communities
SELECT 'STAKEHOLDER ROLES' as info, cs.community_id, cs.user_id, cs.role, c.name
FROM community_stakeholders cs
JOIN communities c ON c.id = cs.community_id
WHERE cs.user_id = auth.uid() AND cs.is_active = true;

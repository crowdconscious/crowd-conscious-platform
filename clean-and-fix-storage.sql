-- Clean existing policies and create new ones
-- Run this in your Supabase SQL editor

-- First, let's see what policies currently exist
SELECT policyname, cmd, roles 
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage';

-- Drop any existing policies that might conflict with our bucket names
-- (These are common default policy names that Supabase creates)
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_0" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_1" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_2" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_3" ON storage.objects;

-- Drop any policies we may have created before
DROP POLICY IF EXISTS "Allow authenticated users full access to community logos" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read of community logos" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users full access to community content" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read of community content" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for community logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload logos" ON storage.objects;
DROP POLICY IF EXISTS "Community admins can update logos" ON storage.objects;
DROP POLICY IF EXISTS "Community admins can delete logos" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for community content" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload content" ON storage.objects;
DROP POLICY IF EXISTS "Community members can update content" ON storage.objects;
DROP POLICY IF EXISTS "Community members can delete content" ON storage.objects;

-- Make sure buckets are public
UPDATE storage.buckets 
SET public = true 
WHERE id IN ('community-logos', 'community-content');

-- Create very simple, permissive policies
CREATE POLICY "community_logos_all_access" 
ON storage.objects 
FOR ALL 
USING (bucket_id = 'community-logos');

CREATE POLICY "community_content_all_access" 
ON storage.objects 
FOR ALL 
USING (bucket_id = 'community-content');

-- Verify setup
SELECT id, name, public FROM storage.buckets WHERE id LIKE 'community%';

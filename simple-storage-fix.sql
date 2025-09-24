-- Simple fix for storage upload issues
-- Run this in your Supabase SQL editor

-- Option 1: Disable RLS on storage.objects temporarily for testing
-- (You can re-enable it later with more specific policies)
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Option 2: If you want to keep RLS enabled, create very permissive policies
-- Uncomment the following lines and comment out the line above

/*
-- Drop all existing storage policies first
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_0" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_1" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_2" ON storage.objects;
DROP POLICY IF EXISTS "Give users access to own folder 1oj01fe_3" ON storage.objects;

-- Create very simple policies
CREATE POLICY "Allow all authenticated users full access to community-logos" ON storage.objects
FOR ALL USING (bucket_id = 'community-logos' AND auth.role() = 'authenticated');

CREATE POLICY "Allow all authenticated users full access to community-content" ON storage.objects  
FOR ALL USING (bucket_id = 'community-content' AND auth.role() = 'authenticated');

CREATE POLICY "Allow public read access to community buckets" ON storage.objects
FOR SELECT USING (bucket_id IN ('community-logos', 'community-content'));
*/

-- Verify buckets exist
SELECT id, name, public, file_size_limit 
FROM storage.buckets 
WHERE id IN ('community-logos', 'community-content');

-- Supabase-compatible storage fix
-- Run this in your Supabase SQL editor

-- First, let's make sure the buckets are properly configured
UPDATE storage.buckets 
SET public = true 
WHERE id IN ('community-logos', 'community-content');

-- Create very permissive policies that should work in Supabase
-- These policies use Supabase's recommended patterns

-- Policy for community-logos bucket - allow all operations for authenticated users
CREATE POLICY "Allow authenticated users full access to community logos" 
ON storage.objects 
FOR ALL 
TO authenticated 
USING (bucket_id = 'community-logos')
WITH CHECK (bucket_id = 'community-logos');

-- Policy for community-logos bucket - allow public read
CREATE POLICY "Allow public read of community logos" 
ON storage.objects 
FOR SELECT 
TO public 
USING (bucket_id = 'community-logos');

-- Policy for community-content bucket - allow all operations for authenticated users  
CREATE POLICY "Allow authenticated users full access to community content" 
ON storage.objects 
FOR ALL 
TO authenticated 
USING (bucket_id = 'community-content')
WITH CHECK (bucket_id = 'community-content');

-- Policy for community-content bucket - allow public read
CREATE POLICY "Allow public read of community content" 
ON storage.objects 
FOR SELECT 
TO public 
USING (bucket_id = 'community-content');

-- Verify the setup
SELECT 
  b.id as bucket_id,
  b.name as bucket_name, 
  b.public as is_public,
  b.file_size_limit,
  COUNT(p.policyname) as policy_count
FROM storage.buckets b
LEFT JOIN pg_policies p ON p.tablename = 'objects' AND p.policyname LIKE '%community%'
WHERE b.id IN ('community-logos', 'community-content')
GROUP BY b.id, b.name, b.public, b.file_size_limit;

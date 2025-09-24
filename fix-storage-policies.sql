-- Fix RLS policies for storage buckets
-- Run this in your Supabase SQL editor

-- First, drop all existing policies for community-logos bucket
DROP POLICY IF EXISTS "Public read access for community logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload logos" ON storage.objects;
DROP POLICY IF EXISTS "Community admins can update logos" ON storage.objects;
DROP POLICY IF EXISTS "Community admins can delete logos" ON storage.objects;

-- Drop all existing policies for community-content bucket
DROP POLICY IF EXISTS "Public read access for community content" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload content" ON storage.objects;
DROP POLICY IF EXISTS "Community members can update content" ON storage.objects;
DROP POLICY IF EXISTS "Community members can delete content" ON storage.objects;

-- Create more permissive policies for community-logos bucket

-- Allow public read access to all logos
CREATE POLICY "Allow public read access to community logos" ON storage.objects
FOR SELECT USING (bucket_id = 'community-logos');

-- Allow authenticated users to insert logos
CREATE POLICY "Allow authenticated users to upload community logos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to update logos
CREATE POLICY "Allow authenticated users to update community logos" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete logos
CREATE POLICY "Allow authenticated users to delete community logos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Create more permissive policies for community-content bucket

-- Allow public read access to all content
CREATE POLICY "Allow public read access to community content" ON storage.objects
FOR SELECT USING (bucket_id = 'community-content');

-- Allow authenticated users to insert content
CREATE POLICY "Allow authenticated users to upload community content" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to update content
CREATE POLICY "Allow authenticated users to update community content" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete content
CREATE POLICY "Allow authenticated users to delete community content" ON storage.objects
FOR DELETE USING (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Verify the policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%community%'
ORDER BY policyname;

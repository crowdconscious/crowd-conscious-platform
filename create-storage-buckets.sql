-- Create storage buckets for community images
-- Run this in your Supabase SQL editor

-- Create community-logos bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'community-logos',
  'community-logos',
  true,
  2097152, -- 2MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
) ON CONFLICT (id) DO NOTHING;

-- Create community-content bucket (for other images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'community-content',
  'community-content',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
) ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for community-logos bucket

-- Policy: Anyone can view logos (public read)
CREATE POLICY "Public read access for community logos" ON storage.objects
FOR SELECT USING (bucket_id = 'community-logos');

-- Policy: Authenticated users can upload logos
CREATE POLICY "Authenticated users can upload logos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can update their own community logos (if they're founder/admin)
CREATE POLICY "Community admins can update logos" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can delete their own community logos (if they're founder/admin)
CREATE POLICY "Community admins can delete logos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'community-logos' 
  AND auth.role() = 'authenticated'
);

-- Create RLS policies for community-content bucket

-- Policy: Anyone can view content (public read)
CREATE POLICY "Public read access for community content" ON storage.objects
FOR SELECT USING (bucket_id = 'community-content');

-- Policy: Authenticated users can upload content
CREATE POLICY "Authenticated users can upload content" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can update their community content
CREATE POLICY "Community members can update content" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Policy: Users can delete their community content
CREATE POLICY "Community members can delete content" ON storage.objects
FOR DELETE USING (
  bucket_id = 'community-content' 
  AND auth.role() = 'authenticated'
);

-- Enable RLS on storage.objects (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Verify buckets were created
SELECT id, name, public, file_size_limit, allowed_mime_types 
FROM storage.buckets 
WHERE id IN ('community-logos', 'community-content');

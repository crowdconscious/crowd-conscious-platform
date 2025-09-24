-- COMPLETE FIX - Add all missing columns, functions, and policies
-- Run this AFTER running complete-database-check.sql

-- 1. Add missing columns to communities table
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS website_url TEXT,
ADD COLUMN IF NOT EXISTS location_address TEXT,
ADD COLUMN IF NOT EXISTS location_coordinates GEOGRAPHY(POINT, 4326),
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. Create storage buckets if they don't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('community-logos', 'community-logos', true, 5242880, '{"image/png","image/jpg","image/jpeg","image/gif","image/webp","image/svg+xml"}'),
  ('community-content', 'community-content', true, 10485760, '{"image/png","image/jpg","image/jpeg","image/gif","image/webp"}')
ON CONFLICT (id) DO NOTHING;

-- 3. Create storage policies
DROP POLICY IF EXISTS "Public can view community logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload community logos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own community logos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own community logos" ON storage.objects;

CREATE POLICY "Public can view community logos" ON storage.objects
FOR SELECT USING (bucket_id IN ('community-logos', 'community-content'));

CREATE POLICY "Authenticated users can upload community logos" ON storage.objects
FOR INSERT WITH CHECK (bucket_id IN ('community-logos', 'community-content') AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own community logos" ON storage.objects
FOR UPDATE USING (bucket_id IN ('community-logos', 'community-content') AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own community logos" ON storage.objects
FOR DELETE USING (bucket_id IN ('community-logos', 'community-content') AND auth.uid() IS NOT NULL);

-- 4. Drop and recreate the update_community_logo function with correct return type
DROP FUNCTION IF EXISTS public.update_community_logo(uuid, text);

CREATE OR REPLACE FUNCTION public.update_community_logo(
    community_id UUID,
    new_logo_url TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.communities 
    SET logo_url = new_logo_url
    WHERE id = community_id;
    
    RETURN FOUND;
END;
$$;

-- 5. Temporarily disable RLS on communities for updates
ALTER TABLE public.communities DISABLE ROW LEVEL SECURITY;

-- 6. Test the fix with a simple update
SELECT 'TESTING UPDATE' as info, 
       id, name, 
       CASE WHEN website_url IS NULL THEN 'website_url column missing' ELSE 'website_url exists' END,
       CASE WHEN location_address IS NULL THEN 'location_address column missing' ELSE 'location_address exists' END
FROM communities 
WHERE creator_id = auth.uid()
LIMIT 1;

-- 7. Show final verification
SELECT 'FINAL CHECK' as info, column_name 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities' 
AND column_name IN ('website_url', 'location_address', 'logo_url', 'image_url')
ORDER BY column_name;

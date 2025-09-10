-- Ensure badge_url exists on certifications
ALTER TABLE public.certifications
ADD COLUMN IF NOT EXISTS badge_url text;

-- Create storage buckets for certification assets (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('certification-logos', 'certification-logos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('certification-badges', 'certification-badges', true)
ON CONFLICT (id) DO NOTHING;

-- Public read access for logos
CREATE POLICY "Public read certification logos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'certification-logos');

-- Public read access for badges
CREATE POLICY "Public read certification badges"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'certification-badges');

-- Authenticated users can upload/update/delete their own files under a user folder prefix
-- Logos: users/{uid}/...
CREATE POLICY "Users can upload certification logos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'certification-logos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update certification logos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'certification-logos'
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'certification-logos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete certification logos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'certification-logos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Badges: users/{uid}/...
CREATE POLICY "Users can upload certification badges"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'certification-badges'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update certification badges"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'certification-badges'
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'certification-badges'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete certification badges"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'certification-badges'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
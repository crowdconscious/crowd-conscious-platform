
-- Create a storage bucket for business logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'business-logos', 
  'business-logos', 
  true, 
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
);

-- Create storage policies for business logos
CREATE POLICY "Anyone can view business logos" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'business-logos');

CREATE POLICY "Authenticated users can upload business logos" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'business-logos' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update business logos" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'business-logos' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can delete business logos" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'business-logos' 
  AND auth.uid() IS NOT NULL
);

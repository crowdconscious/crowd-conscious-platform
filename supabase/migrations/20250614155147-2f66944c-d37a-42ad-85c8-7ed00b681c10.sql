
-- Create a storage bucket for event flyers
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-flyers', 
  'event-flyers', 
  true, 
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Create storage policies for event flyers
CREATE POLICY "Anyone can view event flyers" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'event-flyers');

CREATE POLICY "Authenticated users can upload event flyers" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'event-flyers' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Users can update their own event flyers" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'event-flyers' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own event flyers" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'event-flyers' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Add flyer_image_url column to community_events table
ALTER TABLE public.community_events 
ADD COLUMN flyer_image_url TEXT;

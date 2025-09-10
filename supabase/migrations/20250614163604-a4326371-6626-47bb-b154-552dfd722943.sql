
-- Create storage bucket for certificates
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificates', 'certificates', true);

-- Create RLS policies for the certificates bucket
CREATE POLICY "Authenticated users can view certificates" ON storage.objects
FOR SELECT USING (bucket_id = 'certificates' AND auth.role() = 'authenticated');

CREATE POLICY "Admins can upload certificates" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'certificates' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update certificates" ON storage.objects
FOR UPDATE USING (bucket_id = 'certificates' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete certificates" ON storage.objects
FOR DELETE USING (bucket_id = 'certificates' AND public.has_role(auth.uid(), 'admin'));

-- Add certificate_url column to certification_applications table
ALTER TABLE public.certification_applications 
ADD COLUMN certificate_url TEXT;

-- Add certificate_url column to business_certifications table
ALTER TABLE public.business_certifications 
ADD COLUMN certificate_url TEXT;

-- Update the certification approval function to copy certificate URL
CREATE OR REPLACE FUNCTION public.handle_certification_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- If status changed to approved, add to business_certifications
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    INSERT INTO public.business_certifications (business_id, certification_id, certificate_url)
    VALUES (NEW.business_id, NEW.certification_id, NEW.certificate_url)
    ON CONFLICT (business_id, certification_id) DO UPDATE 
    SET certificate_url = NEW.certificate_url;
    
    -- Create a community post about the achievement
    INSERT INTO public.community_posts (user_id, content, post_type)
    VALUES (
      NEW.applicant_id,
      'Just earned the ' || (SELECT name FROM public.certifications WHERE id = NEW.certification_id) || ' certification! 🎉',
      'post'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

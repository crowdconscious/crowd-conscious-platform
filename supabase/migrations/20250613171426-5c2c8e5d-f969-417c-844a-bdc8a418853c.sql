
-- Create table for certification applications
CREATE TABLE public.certification_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.business_locations(id) ON DELETE CASCADE NOT NULL,
  certification_id UUID REFERENCES public.certifications(id) ON DELETE CASCADE NOT NULL,
  applicant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  application_message TEXT,
  admin_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(business_id, certification_id) -- Prevent duplicate applications for same business/certification
);

-- Enable RLS
ALTER TABLE public.certification_applications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for certification applications
CREATE POLICY "Business owners can view their applications" 
  ON public.certification_applications 
  FOR SELECT 
  USING (
    EXISTS (SELECT 1 FROM public.business_locations WHERE id = business_id AND owner_id = auth.uid())
  );

CREATE POLICY "Business owners can create applications" 
  ON public.certification_applications 
  FOR INSERT 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.business_locations WHERE id = business_id AND owner_id = auth.uid())
    AND applicant_id = auth.uid()
  );

CREATE POLICY "Admins can manage all applications" 
  ON public.certification_applications 
  FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Function to automatically add business certification when application is approved
CREATE OR REPLACE FUNCTION public.handle_certification_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- If status changed to approved, add to business_certifications
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    INSERT INTO public.business_certifications (business_id, certification_id)
    VALUES (NEW.business_id, NEW.certification_id)
    ON CONFLICT (business_id, certification_id) DO NOTHING;
    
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

-- Trigger for certification approval
CREATE TRIGGER certification_approval_trigger
  AFTER UPDATE ON public.certification_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_certification_approval();

-- Enable realtime for certification applications
ALTER TABLE public.certification_applications REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.certification_applications;

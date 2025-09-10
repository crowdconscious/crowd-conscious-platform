
-- Add business profile reference to certification applications
ALTER TABLE public.certification_applications 
ADD COLUMN profile_based boolean DEFAULT false;

-- Update the certification applications to allow null business_id when it's profile-based
ALTER TABLE public.certification_applications 
ALTER COLUMN business_id DROP NOT NULL;

-- Add a check constraint to ensure either business_id OR profile_based is set
ALTER TABLE public.certification_applications 
ADD CONSTRAINT certification_application_source_check 
CHECK (
  (business_id IS NOT NULL AND profile_based = false) OR 
  (business_id IS NULL AND profile_based = true)
);

-- Update business_certifications to also allow profile-based certifications
ALTER TABLE public.business_certifications 
ADD COLUMN profile_based boolean DEFAULT false,
ADD COLUMN profile_id uuid REFERENCES public.profiles(id);

-- Add constraint to business_certifications for source validation
ALTER TABLE public.business_certifications 
ADD CONSTRAINT business_certification_source_check 
CHECK (
  (business_id IS NOT NULL AND profile_based = false) OR 
  (profile_id IS NOT NULL AND profile_based = true)
);

-- Update the certification approval function to handle profile-based applications
CREATE OR REPLACE FUNCTION public.handle_certification_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- Run only when an application is newly approved
  IF NEW.status = 'approved' AND (OLD IS NULL OR OLD.status != 'approved') THEN
    -- Action 1: Add to business_certifications table
    IF NEW.profile_based = true THEN
      -- Profile-based certification
      INSERT INTO public.business_certifications (profile_id, certification_id, certificate_url, profile_based)
      VALUES (NEW.applicant_id, NEW.certification_id, NEW.certificate_url, true)
      ON CONFLICT (profile_id, certification_id) DO UPDATE 
      SET certificate_url = NEW.certificate_url;
    ELSE
      -- Location-based certification
      INSERT INTO public.business_certifications (business_id, certification_id, certificate_url, profile_based)
      VALUES (NEW.business_id, NEW.certification_id, NEW.certificate_url, false)
      ON CONFLICT (business_id, certification_id) DO UPDATE 
      SET certificate_url = NEW.certificate_url;
    END IF;
    
    -- Action 2: Create a community post about the achievement
    INSERT INTO public.community_posts (user_id, content, post_type)
    VALUES (
      NEW.applicant_id,
      'Just earned the ' || (SELECT name FROM public.certifications WHERE id = NEW.certification_id) || ' certification! 🎉',
      'post'
    );

    -- Action 3: Create a new certification challenge (only for location-based certifications)
    IF NEW.profile_based = false AND NEW.business_id IS NOT NULL THEN
      INSERT INTO public.certification_challenges (
          application_id,
          business_id,
          certification_id,
          start_date,
          end_date,
          required_interactions
      )
      VALUES (
          NEW.id,
          NEW.business_id,
          NEW.certification_id,
          now(),
          now() + interval '30 days',
          10 -- The required number of interactions
      )
      ON CONFLICT (application_id) DO NOTHING; -- Avoid errors on re-approval
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public';

-- Add unique constraint for profile-based certifications
ALTER TABLE public.business_certifications 
ADD CONSTRAINT unique_profile_certification 
UNIQUE (profile_id, certification_id);

-- Update existing constraint to be conditional
ALTER TABLE public.business_certifications 
DROP CONSTRAINT IF EXISTS business_certifications_business_id_certification_id_key;

ALTER TABLE public.business_certifications 
ADD CONSTRAINT unique_business_certification 
UNIQUE (business_id, certification_id);

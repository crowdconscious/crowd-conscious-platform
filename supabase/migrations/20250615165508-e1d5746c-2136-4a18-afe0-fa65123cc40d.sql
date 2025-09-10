
-- Backfill challenges for already approved applications that are missing one.
INSERT INTO public.certification_challenges (application_id, business_id, certification_id, start_date, end_date, required_interactions)
SELECT
    ca.id,
    ca.business_id,
    ca.certification_id,
    now(),
    now() + interval '30 days',
    10
FROM
    public.certification_applications ca
WHERE
    ca.status = 'approved'
    AND NOT EXISTS (
        SELECT 1
        FROM public.certification_challenges cc
        WHERE cc.application_id = ca.id
    )
ON CONFLICT (application_id) DO NOTHING;

-- Consolidate approval logic into a single trigger and function

-- 1. Drop the separate challenge creation trigger and function
DROP TRIGGER IF EXISTS on_certification_approved_create_challenge ON public.certification_applications;
DROP FUNCTION IF EXISTS public.create_certification_challenge();

-- 2. Create an updated, consolidated function for handling approvals
CREATE OR REPLACE FUNCTION public.handle_certification_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Run only when an application is newly approved
  IF NEW.status = 'approved' AND (OLD IS NULL OR OLD.status != 'approved') THEN
    -- Action 1: Add to business_certifications table
    INSERT INTO public.business_certifications (business_id, certification_id, certificate_url)
    VALUES (NEW.business_id, NEW.certification_id, NEW.certificate_url)
    ON CONFLICT (business_id, certification_id) DO UPDATE 
    SET certificate_url = NEW.certificate_url;
    
    -- Action 2: Create a community post about the achievement
    INSERT INTO public.community_posts (user_id, content, post_type)
    VALUES (
      NEW.applicant_id,
      'Just earned the ' || (SELECT name FROM public.certifications WHERE id = NEW.certification_id) || ' certification! 🎉',
      'post'
    );

    -- Action 3: Create a new certification challenge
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
  
  RETURN NEW;
END;
$$;

-- 3. Update the trigger to fire on INSERT or UPDATE
DROP TRIGGER IF EXISTS certification_approval_trigger ON public.certification_applications;
CREATE TRIGGER certification_approval_trigger
  AFTER INSERT OR UPDATE ON public.certification_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_certification_approval();

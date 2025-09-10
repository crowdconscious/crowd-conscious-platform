
-- Function to handle the logic when a certification challenge is failed.
-- This is called by the `update-certification-challenges` edge function.
CREATE OR REPLACE FUNCTION public.handle_failed_challenge(
    p_challenge_id UUID,
    p_business_id UUID,
    p_certification_id UUID,
    p_application_id UUID
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Action 1: Mark the challenge as 'failed' to keep a record.
    UPDATE public.certification_challenges
    SET status = 'failed', updated_at = now()
    WHERE id = p_challenge_id;

    -- Action 2: Revoke the actual certification from the business.
    DELETE FROM public.business_certifications
    WHERE business_id = p_business_id AND certification_id = p_certification_id;

    -- Action 3: Set the application status to 'rejected' to force re-application.
    -- Add a note for clarity for admins.
    UPDATE public.certification_applications
    SET 
        status = 'rejected', 
        reviewed_at = now(),
        admin_notes = 'Certification revoked automatically due to not meeting the community challenge requirements.'
    WHERE id = p_application_id;
END;
$$;

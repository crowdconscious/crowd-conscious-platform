
-- Create a status enum for challenges
CREATE TYPE public.certification_challenge_status AS ENUM ('active', 'completed', 'failed');

-- Create table to track certification challenges
CREATE TABLE public.certification_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL UNIQUE REFERENCES public.certification_applications(id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES public.business_locations(id) ON DELETE CASCADE,
    certification_id UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    status public.certification_challenge_status NOT NULL DEFAULT 'active',
    interaction_count INT NOT NULL DEFAULT 0,
    required_interactions INT NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add RLS to the new table
ALTER TABLE public.certification_challenges ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can manage all challenges
CREATE POLICY "Admins can manage certification challenges"
ON public.certification_challenges
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Policy: Business owners can view their own challenges
CREATE POLICY "Business owners can view their own challenges"
ON public.certification_challenges
FOR SELECT
USING (EXISTS (
    SELECT 1 FROM public.business_locations
    WHERE public.business_locations.id = certification_challenges.business_id
    AND public.business_locations.owner_id = auth.uid()
));

-- Function to create a challenge when a certification is approved
CREATE OR REPLACE FUNCTION public.create_certification_challenge()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Check if the status is changing to 'approved'
    IF NEW.status = 'approved' AND (OLD IS NULL OR OLD.status != 'approved') THEN
        -- Insert a new challenge, valid for 30 days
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

-- Create the trigger on the certification_applications table
CREATE TRIGGER on_certification_approved_create_challenge
AFTER INSERT OR UPDATE ON public.certification_applications
FOR EACH ROW
EXECUTE FUNCTION public.create_certification_challenge();


-- Harden RLS on anonymous_challenge_participants with safe idempotency
BEGIN;

ALTER TABLE IF EXISTS public.anonymous_challenge_participants ENABLE ROW LEVEL SECURITY;

-- Drop any permissive SELECT policies (dynamic)
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN 
    SELECT policyname 
    FROM pg_policies 
    WHERE schemaname='public' 
      AND tablename='anonymous_challenge_participants' 
      AND cmd='select' 
      AND (qual IS NULL OR qual::text = 'true')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.anonymous_challenge_participants', pol.policyname);
  END LOOP;
END $$;

-- Ensure INSERT (anonymous) exists - ignore if already present
DO $$ BEGIN
  BEGIN
    CREATE POLICY "Allow anonymous challenge participation"
    ON public.anonymous_challenge_participants
    FOR INSERT
    WITH CHECK (true);
  EXCEPTION WHEN duplicate_object THEN
    -- policy already exists
    NULL;
  END;
END $$;

-- Ensure restricted SELECT exists - ignore if already present
DO $$ BEGIN
  BEGIN
    CREATE POLICY "Organizers and admins can view anonymous challenge participation"
    ON public.anonymous_challenge_participants
    FOR SELECT
    USING (
      public.has_role(auth.uid(), 'admin'::public.user_role)
      OR EXISTS (
        SELECT 1 FROM public.community_challenges cc
        WHERE cc.id = anonymous_challenge_participants.challenge_id
          AND cc.organizer_id = auth.uid()
      )
    );
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
END $$;

COMMIT;
-- Ensure strict RLS and restricted SELECT on anonymous_challenge_participants
BEGIN;

-- 1) Enable Row Level Security on the table (idempotent)
ALTER TABLE IF EXISTS public.anonymous_challenge_participants ENABLE ROW LEVEL SECURITY;

-- 2) Remove any overly-permissive public SELECT policies on this table (if present)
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

-- 3) Ensure INSERT is allowed for anonymous participation (existing behavior)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' 
      AND tablename='anonymous_challenge_participants' 
      AND policyname='Allow anonymous challenge participation' 
      AND cmd='insert'
  ) THEN
    CREATE POLICY "Allow anonymous challenge participation"
    ON public.anonymous_challenge_participants
    FOR INSERT
    WITH CHECK (true);
  END IF;
END $$;

-- 4) Restrict SELECT to only challenge organizers and admins
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' 
      AND tablename='anonymous_challenge_participants' 
      AND policyname='Organizers and admins can view anonymous challenge participation' 
      AND cmd='select'
  ) THEN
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
  END IF;
END $$;

COMMIT;
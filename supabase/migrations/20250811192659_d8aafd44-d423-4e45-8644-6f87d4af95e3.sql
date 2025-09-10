-- Strengthen RLS for anonymous challenge participants to ensure only organizers and admins can read
-- and everyone (including anon) can insert.

-- 1) Ensure RLS is enabled and enforced
ALTER TABLE public.anonymous_challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_challenge_participants FORCE ROW LEVEL SECURITY;

-- 2) Remove any overly permissive public read policy if it exists
DROP POLICY IF EXISTS "Anyone can view anonymous challenge participants" ON public.anonymous_challenge_participants;
DROP POLICY IF EXISTS "Anyone can view anonymous challenge participatio" ON public.anonymous_challenge_participants;

-- 3) Recreate precise policies
-- Allow INSERT from anyone (for anonymous participation)
DROP POLICY IF EXISTS "Allow anonymous challenge participation" ON public.anonymous_challenge_participants;
CREATE POLICY "Allow anonymous challenge participation"
ON public.anonymous_challenge_participants
FOR INSERT
WITH CHECK (true);

-- Restrict SELECT to admins or the organizer of the challenge
DROP POLICY IF EXISTS "Organizers and admins can view anonymous challenge participation" ON public.anonymous_challenge_participants;
CREATE POLICY "Organizers and admins can view anonymous challenge participation"
ON public.anonymous_challenge_participants
FOR SELECT
USING (
  public.has_role(auth.uid(), 'admin'::public.user_role) OR
  EXISTS (
    SELECT 1 FROM public.community_challenges cc
    WHERE cc.id = anonymous_challenge_participants.challenge_id
      AND cc.organizer_id = auth.uid()
  )
);

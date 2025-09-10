-- Tighten RLS on anonymous_challenge_participants to prevent public reads
-- 1) Remove overly-permissive SELECT policy
DROP POLICY IF EXISTS "Allow reading challenge participation" ON public.anonymous_challenge_participants;

-- 2) Create restricted SELECT policy for organizers and admins only
CREATE POLICY "Organizers and admins can view anonymous challenge participation"
ON public.anonymous_challenge_participants
FOR SELECT
USING (
  has_role(auth.uid(), 'admin') OR
  EXISTS (
    SELECT 1 FROM public.community_challenges cc
    WHERE cc.id = anonymous_challenge_participants.challenge_id
      AND cc.organizer_id = auth.uid()
  )
);

-- Keep existing INSERT policy that allows anonymous participation intact
-- "Allow anonymous challenge participation" remains unchanged
-- Tighten RLS on anonymous_event_registrations to prevent public reads and include admins
-- 1) Remove previous organizer-only SELECT policy (if present)
DROP POLICY IF EXISTS "Authenticated users can view anonymous registrations for their" ON public.anonymous_event_registrations;

-- 2) Create restricted SELECT policy for organizers and admins
CREATE POLICY "Organizers and admins can view anonymous event registrations"
ON public.anonymous_event_registrations
FOR SELECT
USING (
  has_role(auth.uid(), 'admin') OR
  EXISTS (
    SELECT 1 FROM public.community_events ce
    WHERE ce.id = anonymous_event_registrations.event_id
      AND ce.organizer_id = auth.uid()
  )
);

-- Keep existing INSERT policy that allows anonymous event registration intact
-- "Anyone can create anonymous event registrations" remains unchanged
-- Create a single aggregator for business interactions within a time window
CREATE OR REPLACE FUNCTION public.get_business_interaction_count(
  p_business_id uuid,
  p_start_date timestamptz,
  p_end_date timestamptz
)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_interactions integer := 0;
BEGIN
  -- Authenticated event attendees
  total_interactions := total_interactions + COALESCE((
    SELECT COUNT(ea.id)
    FROM public.event_attendees ea
    JOIN public.community_events ce ON ea.event_id = ce.id
    WHERE ce.business_id = p_business_id
      AND ea.joined_at >= p_start_date
      AND ea.joined_at < p_end_date
  ), 0);

  -- Anonymous event registrations
  total_interactions := total_interactions + COALESCE((
    SELECT COUNT(aer.id)
    FROM public.anonymous_event_registrations aer
    JOIN public.community_events ce2 ON aer.event_id = ce2.id
    WHERE ce2.business_id = p_business_id
      AND aer.created_at >= p_start_date
      AND aer.created_at < p_end_date
  ), 0);

  -- Authenticated poll votes
  total_interactions := total_interactions + COALESCE((
    SELECT COUNT(pv.id)
    FROM public.poll_votes pv
    JOIN public.community_polls cp ON pv.poll_id = cp.id
    WHERE cp.business_id = p_business_id
      AND pv.created_at >= p_start_date
      AND pv.created_at < p_end_date
  ), 0);

  -- Anonymous poll responses (both option votes and text responses)
  total_interactions := total_interactions + COALESCE((
    SELECT COUNT(apr.id)
    FROM public.anonymous_poll_responses apr
    JOIN public.community_polls cp2 ON apr.poll_id = cp2.id
    WHERE cp2.business_id = p_business_id
      AND apr.created_at >= p_start_date
      AND apr.created_at < p_end_date
  ), 0);

  RETURN total_interactions;
END;
$$;
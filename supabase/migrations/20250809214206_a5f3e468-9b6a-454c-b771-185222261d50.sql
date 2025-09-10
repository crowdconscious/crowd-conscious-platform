-- Materialized views and RPC functions for Organization Insights performance
BEGIN;

-- MV: Event engagement per event
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_event_engagement AS
SELECT
  ce.id AS event_id,
  ce.business_id,
  ce.title,
  ce.event_date,
  COALESCE((SELECT COUNT(*) FROM public.event_attendees ea WHERE ea.event_id = ce.id), 0) AS attendees_auth,
  COALESCE((SELECT COUNT(*) FROM public.anonymous_event_registrations aer WHERE aer.event_id = ce.id), 0) AS registrations_anon
FROM public.community_events ce;

CREATE UNIQUE INDEX IF NOT EXISTS mv_event_engagement_event_id_idx ON public.mv_event_engagement (event_id);
CREATE INDEX IF NOT EXISTS mv_event_engagement_business_idx ON public.mv_event_engagement (business_id);

-- MV: Poll option counts
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_poll_option_counts AS
SELECT
  po.id AS option_id,
  po.poll_id,
  cp.business_id,
  po.option_text,
  COALESCE((SELECT COUNT(*) FROM public.poll_votes pv WHERE pv.option_id = po.id), 0) AS votes_auth,
  COALESCE((SELECT COUNT(*) FROM public.anonymous_poll_responses apr WHERE apr.option_id = po.id), 0) AS votes_anon
FROM public.poll_options po
JOIN public.community_polls cp ON cp.id = po.poll_id;

CREATE UNIQUE INDEX IF NOT EXISTS mv_poll_option_counts_option_id_idx ON public.mv_poll_option_counts (option_id);
CREATE INDEX IF NOT EXISTS mv_poll_option_counts_poll_idx ON public.mv_poll_option_counts (poll_id);
CREATE INDEX IF NOT EXISTS mv_poll_option_counts_business_idx ON public.mv_poll_option_counts (business_id);

-- MV: Poll text response counts
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_poll_text_counts AS
SELECT
  cp.id AS poll_id,
  cp.business_id,
  COALESCE((SELECT COUNT(*) FROM public.anonymous_poll_responses apr WHERE apr.poll_id = cp.id AND apr.response_text IS NOT NULL), 0) AS text_responses_count
FROM public.community_polls cp
WHERE cp.poll_type = 'text_response';

CREATE UNIQUE INDEX IF NOT EXISTS mv_poll_text_counts_poll_id_idx ON public.mv_poll_text_counts (poll_id);
CREATE INDEX IF NOT EXISTS mv_poll_text_counts_business_idx ON public.mv_poll_text_counts (business_id);

-- RPC: Authorized access to event engagement
CREATE OR REPLACE FUNCTION public.get_event_engagement_for_business(p_business_id uuid)
RETURNS TABLE (id uuid, title text, event_date timestamptz, attendees_auth int, registrations_anon int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.is_business_owner_or_admin(auth.uid(), p_business_id) OR public.is_business_manager(auth.uid(), p_business_id) OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT event_id, title, event_date, attendees_auth, registrations_anon
  FROM public.mv_event_engagement
  WHERE business_id = p_business_id
  ORDER BY event_date DESC;
END;
$$;

-- RPC: Authorized access to polls list
CREATE OR REPLACE FUNCTION public.get_polls_for_business(p_business_id uuid)
RETURNS TABLE (id uuid, question text, poll_type text, created_at timestamptz, expires_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.is_business_owner_or_admin(auth.uid(), p_business_id) OR public.is_business_manager(auth.uid(), p_business_id) OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  RETURN QUERY
  SELECT cp.id, cp.question, cp.poll_type, cp.created_at, cp.expires_at
  FROM public.community_polls cp
  WHERE cp.business_id = p_business_id
  ORDER BY cp.created_at DESC;
END;
$$;

-- RPC: Authorized access to poll option counts
CREATE OR REPLACE FUNCTION public.get_poll_option_counts_for_business(p_business_id uuid)
RETURNS TABLE (poll_id uuid, option_id uuid, option_text text, votes_auth int, votes_anon int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.is_business_owner_or_admin(auth.uid(), p_business_id) OR public.is_business_manager(auth.uid(), p_business_id) OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT poll_id, option_id, option_text, votes_auth, votes_anon
  FROM public.mv_poll_option_counts
  WHERE business_id = p_business_id;
END;
$$;

-- RPC: Authorized access to poll text counts
CREATE OR REPLACE FUNCTION public.get_poll_text_counts_for_business(p_business_id uuid)
RETURNS TABLE (poll_id uuid, text_responses_count int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.is_business_owner_or_admin(auth.uid(), p_business_id) OR public.is_business_manager(auth.uid(), p_business_id) OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT poll_id, text_responses_count
  FROM public.mv_poll_text_counts
  WHERE business_id = p_business_id;
END;
$$;

-- Initial refreshes (concurrent allowed due to unique indexes)
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_event_engagement;
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_poll_option_counts;
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_poll_text_counts;

-- Schedule hourly refresh (at minute 5)
SELECT cron.schedule(
  'refresh-org-insights-mv-hourly',
  '5 * * * *',
  $$
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_event_engagement;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_poll_option_counts;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_poll_text_counts;
  $$
);

COMMIT;
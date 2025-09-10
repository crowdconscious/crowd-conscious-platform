
-- Fix search_path warnings for the three helper functions
-- Update count_event_attendees_for_business function
CREATE OR REPLACE FUNCTION public.count_event_attendees_for_business(p_business_id uuid, p_start_date timestamp with time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(COUNT(ea.id), 0)::INT
    FROM public.event_attendees ea
    JOIN public.community_events ce ON ea.event_id = ce.id
    WHERE ce.business_id = p_business_id
    AND ea.joined_at >= p_start_date
  );
END;
$$;

-- Update count_post_interactions_for_user function
CREATE OR REPLACE FUNCTION public.count_post_interactions_for_user(p_user_id uuid, p_start_date timestamp with time zone)
RETURNS TABLE(likes bigint, comments bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
    SELECT
      COALESCE(SUM(likes_count), 0)::BIGINT,
      COALESCE(SUM(replies_count), 0)::BIGINT
    FROM public.community_posts
    WHERE user_id = p_user_id
    AND created_at >= p_start_date;
END;
$$;

-- Update count_poll_votes_for_user function
CREATE OR REPLACE FUNCTION public.count_poll_votes_for_user(p_user_id uuid, p_start_date timestamp with time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT COALESCE(SUM(po.votes_count), 0)::INT
    FROM public.poll_options po
    JOIN public.community_polls cp ON po.poll_id = cp.id
    WHERE cp.creator_id = p_user_id
    AND cp.created_at >= p_start_date
  );
END;
$$;

-- Note: The pg_net extension warning is expected and safe - it's used for HTTP requests in cron jobs
-- and is properly configured by Supabase for the public schema where it's needed

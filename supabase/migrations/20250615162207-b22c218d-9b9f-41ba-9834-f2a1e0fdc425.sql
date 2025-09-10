
-- Helper function to count event attendees for a business's events
CREATE OR REPLACE FUNCTION public.count_event_attendees_for_business(p_business_id UUID, p_start_date TIMESTAMPTZ)
RETURNS INT LANGUAGE plpgsql AS $$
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

-- Helper function to count post likes and comments for a user's posts
CREATE OR REPLACE FUNCTION public.count_post_interactions_for_user(p_user_id UUID, p_start_date TIMESTAMPTZ)
RETURNS TABLE(likes BIGINT, comments BIGINT) LANGUAGE plpgsql AS $$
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

-- Helper function to count poll votes for a user's polls
CREATE OR REPLACE FUNCTION public.count_poll_votes_for_user(p_user_id UUID, p_start_date TIMESTAMPTZ)
RETURNS INT LANGUAGE plpgsql AS $$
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

-- Enable pg_cron if not already enabled
-- This is handled by Supabase, but we ensure it's noted.
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the background task to run once every day at midnight UTC.
SELECT cron.schedule(
  'update-certification-challenges-daily',
  '0 0 * * *', -- Cron syntax for "at 00:00 every day"
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/update-certification-challenges',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  )
  $$
);

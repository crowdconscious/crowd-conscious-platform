
-- Function to handle failed certification challenges
CREATE OR REPLACE FUNCTION public.handle_failed_challenge(
    p_challenge_id UUID,
    p_business_id UUID,
    p_certification_id UUID,
    p_application_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    -- Action 1: Mark the challenge as 'failed' to keep a record.
    UPDATE public.certification_challenges
    SET status = 'failed', updated_at = now()
    WHERE id = p_challenge_id;

    -- Action 2: Revoke the actual certification from the business.
    DELETE FROM public.business_certifications
    WHERE business_id = p_business_id AND certification_id = p_certification_id;

    -- Action 3: Set the application status to 'rejected' to force re-application.
    -- Add a note for clarity for admins.
    UPDATE public.certification_applications
    SET 
        status = 'rejected', 
        reviewed_at = now(),
        admin_notes = 'Certification revoked automatically due to not meeting the community challenge requirements.'
    WHERE id = p_application_id;
END;
$$;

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

-- Enable pg_cron and pg_net extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule the background task to run once every day at 3:00 AM UTC for certification challenges
SELECT cron.schedule(
  'update-certification-challenges-daily',
  '0 3 * * *', -- At 3:00 AM every day
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/update-certification-challenges',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  )
  $$
);

-- Schedule inactive user cleanup at 2:00 AM UTC daily
SELECT cron.schedule(
  'cleanup-inactive-users',
  '0 2 * * *', -- At 2:00 AM every day
  $$
  SELECT
    net.http_post(
        url:='https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/cleanup-inactive-users',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
        body:='{"automated": true}'::jsonb
    ) as request_id;
  $$
);

-- Schedule inactivity reminders at 1:00 AM UTC daily (1 hour before cleanup)
SELECT cron.schedule(
  'send-inactivity-reminders',
  '0 1 * * *', -- At 1:00 AM every day
  $$
  SELECT
    net.http_post(
        url:='https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-inactivity-reminders',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
        body:='{"automated": true}'::jsonb
    ) as request_id;
  $$
);

-- Schedule weekly certification reminders on Mondays at 9:00 AM UTC
SELECT cron.schedule(
  'send-certification-reminders-weekly',
  '0 9 * * 1', -- At 9:00 AM on every Monday
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-certification-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  )
  $$
);

-- Schedule monthly summary emails on the 1st of each month at 10:00 AM UTC
SELECT cron.schedule(
  'send-monthly-summary-emails',
  '0 10 1 * *', -- At 10:00 AM on the 1st day of every month
  $$
  SELECT
    net.http_post(
        url:='https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-monthly-summary',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
        body:='{"sendToAll": true}'::jsonb
    ) as request_id;
  $$
);

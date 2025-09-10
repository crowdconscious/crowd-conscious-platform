
-- Enable the required extensions for cron jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create a cron job to send monthly summaries on the 1st of each month at 9:00 AM UTC
SELECT cron.schedule(
  'send-monthly-summaries',
  '0 9 1 * *', -- At 9:00 AM on the 1st day of every month
  $$
  SELECT
    net.http_post(
        url:='https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-monthly-summary',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
        body:='{"sendToAll": true}'::jsonb
    ) as request_id;
  $$
);

-- Optional: Create a test cron job that runs every 5 minutes for testing (you can delete this later)
SELECT cron.schedule(
  'test-monthly-summaries',
  '*/5 * * * *', -- Every 5 minutes
  $$
  SELECT
    net.http_post(
        url:='https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-monthly-summary',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
        body:='{"sendToAll": true}'::jsonb
    ) as request_id;
  $$
);

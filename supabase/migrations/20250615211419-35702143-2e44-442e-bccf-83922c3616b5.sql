
-- Create a cron job to run the inactive user cleanup daily at 2:00 AM UTC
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

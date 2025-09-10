
-- Schedule a weekly reminder email for active certification challenges
SELECT cron.schedule(
  'send-certification-reminders-weekly',
  '0 9 * * 1', -- Cron syntax for "at 09:00 on every Monday"
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-certification-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  )
  $$
);


-- Schedule a daily job to update certification challenges
SELECT cron.schedule(
  'update-certification-challenges-daily',
  '0 3 * * *', -- At 03:00 UTC every day
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/update-certification-challenges',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  )
  $$
);

-- Schedule a monthly job to send summary emails
SELECT cron.schedule(
  'send-monthly-summary-emails',
  '0 10 1 * *', -- At 10:00 UTC on day-of-month 1
  $$
  SELECT net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-monthly-summary',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := '{"sendToAll": true}'::jsonb
  )
  $$
);


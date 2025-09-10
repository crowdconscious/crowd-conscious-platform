
-- Remove the test cron job that runs every 5 minutes
SELECT cron.unschedule('test-monthly-summaries');

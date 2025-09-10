
-- Function to invoke an edge function for sending notifications
CREATE OR REPLACE FUNCTION public.handle_new_certification_application()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Asynchronously invoke the edge function to send a notification.
  -- The edge function will handle fetching details and sending the email.
  PERFORM net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-application-notification',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := json_build_object('application_id', NEW.id)::jsonb
  );
  
  RETURN NEW;
END;
$$;

-- Trigger to fire after a new application is inserted
CREATE TRIGGER on_new_application_created
  AFTER INSERT ON public.certification_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_certification_application();

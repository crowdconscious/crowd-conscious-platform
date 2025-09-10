
-- Enable real-time updates for the business_members table
ALTER TABLE public.business_members REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.business_members;

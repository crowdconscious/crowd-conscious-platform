
-- Enable real-time updates for business_locations table
ALTER TABLE public.business_locations REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.business_locations;

-- Enable real-time updates for community_posts table
ALTER TABLE public.community_posts REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;

-- Enable real-time updates for community_events table
ALTER TABLE public.community_events REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_events;


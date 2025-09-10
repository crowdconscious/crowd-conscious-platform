
-- Create table for shareable poll/event links
CREATE TABLE public.shareable_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('poll', 'event')),
  content_id UUID NOT NULL,
  link_token TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  view_count INTEGER NOT NULL DEFAULT 0,
  response_count INTEGER NOT NULL DEFAULT 0
);

-- Create table for anonymous poll responses (public users)
CREATE TABLE public.anonymous_poll_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poll_id UUID NOT NULL,
  option_id UUID,
  response_text TEXT,
  link_token TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT anonymous_poll_responses_poll_id_fkey FOREIGN KEY (poll_id) REFERENCES public.community_polls(id) ON DELETE CASCADE,
  CONSTRAINT anonymous_poll_responses_option_id_fkey FOREIGN KEY (option_id) REFERENCES public.poll_options(id) ON DELETE CASCADE
);

-- Create table for anonymous event registrations
CREATE TABLE public.anonymous_event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL,
  link_token TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT anonymous_event_registrations_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.community_events(id) ON DELETE CASCADE
);

-- Add RLS policies for public access
ALTER TABLE public.shareable_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_poll_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_event_registrations ENABLE ROW LEVEL SECURITY;

-- Shareable links policies
CREATE POLICY "Public can view active shareable links" 
  ON public.shareable_links 
  FOR SELECT 
  USING (is_active = true);

CREATE POLICY "Authenticated users can create shareable links" 
  ON public.shareable_links 
  FOR INSERT 
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Creators can manage their shareable links" 
  ON public.shareable_links 
  FOR ALL 
  TO authenticated
  USING (created_by = auth.uid());

-- Anonymous poll responses policies (public access)
CREATE POLICY "Anyone can view anonymous poll responses" 
  ON public.anonymous_poll_responses 
  FOR SELECT 
  USING (true);

CREATE POLICY "Anyone can create anonymous poll responses" 
  ON public.anonymous_poll_responses 
  FOR INSERT 
  WITH CHECK (true);

-- Anonymous event registrations policies (public access)
CREATE POLICY "Authenticated users can view anonymous registrations for their events" 
  ON public.anonymous_event_registrations 
  FOR SELECT 
  TO authenticated
  USING (
    event_id IN (
      SELECT id FROM public.community_events 
      WHERE organizer_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can create anonymous event registrations" 
  ON public.anonymous_event_registrations 
  FOR INSERT 
  WITH CHECK (true);

-- Add indexes for performance
CREATE INDEX idx_shareable_links_token ON public.shareable_links(link_token);
CREATE INDEX idx_shareable_links_content ON public.shareable_links(content_type, content_id);
CREATE INDEX idx_anonymous_poll_responses_poll_id ON public.anonymous_poll_responses(poll_id);
CREATE INDEX idx_anonymous_poll_responses_token ON public.anonymous_poll_responses(link_token);
CREATE INDEX idx_anonymous_event_registrations_event_id ON public.anonymous_event_registrations(event_id);
CREATE INDEX idx_anonymous_event_registrations_token ON public.anonymous_event_registrations(link_token);

-- Function to generate unique link tokens
CREATE OR REPLACE FUNCTION public.generate_link_token()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token TEXT;
  exists_token BOOLEAN;
BEGIN
  LOOP
    -- Generate a random 12-character token
    token := encode(gen_random_bytes(9), 'base64');
    token := replace(replace(replace(token, '+', ''), '/', ''), '=', '');
    token := substr(token, 1, 12);
    
    -- Check if token already exists
    SELECT EXISTS(
      SELECT 1 FROM public.shareable_links WHERE link_token = token
    ) INTO exists_token;
    
    -- Exit loop if token is unique
    IF NOT exists_token THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN token;
END;
$$;

-- Function to update poll option votes including anonymous responses
CREATE OR REPLACE FUNCTION public.update_poll_option_votes_with_anonymous()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Update the votes count including both authenticated and anonymous votes
    UPDATE public.poll_options 
    SET votes_count = (
      SELECT COALESCE(SUM(vote_count), 0) FROM (
        SELECT COUNT(*) as vote_count FROM public.poll_votes WHERE option_id = NEW.option_id
        UNION ALL
        SELECT COUNT(*) as vote_count FROM public.anonymous_poll_responses WHERE option_id = NEW.option_id
      ) combined_votes
    )
    WHERE id = NEW.option_id;
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Update the votes count including both authenticated and anonymous votes
    UPDATE public.poll_options 
    SET votes_count = (
      SELECT COALESCE(SUM(vote_count), 0) FROM (
        SELECT COUNT(*) as vote_count FROM public.poll_votes WHERE option_id = OLD.option_id
        UNION ALL
        SELECT COUNT(*) as vote_count FROM public.anonymous_poll_responses WHERE option_id = OLD.option_id
      ) combined_votes
    )
    WHERE id = OLD.option_id;
    
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Create triggers for anonymous poll responses
CREATE TRIGGER trigger_update_poll_votes_anonymous
  AFTER INSERT OR DELETE ON public.anonymous_poll_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_poll_option_votes_with_anonymous();

-- Function to update shareable link stats
CREATE OR REPLACE FUNCTION public.increment_link_stat(
  p_link_token TEXT,
  p_stat_type TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF p_stat_type = 'view' THEN
    UPDATE public.shareable_links 
    SET view_count = view_count + 1 
    WHERE link_token = p_link_token;
  ELSIF p_stat_type = 'response' THEN
    UPDATE public.shareable_links 
    SET response_count = response_count + 1 
    WHERE link_token = p_link_token;
  END IF;
END;
$$;

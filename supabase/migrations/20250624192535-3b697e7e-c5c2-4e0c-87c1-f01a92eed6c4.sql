
-- Fix search_path warnings for database functions

-- Update generate_link_token function
CREATE OR REPLACE FUNCTION public.generate_link_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

-- Update update_challenge_participants_count function
CREATE OR REPLACE FUNCTION public.update_challenge_participants_count()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.community_challenges 
        SET current_participants = current_participants + 1 
        WHERE id = NEW.challenge_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.community_challenges 
        SET current_participants = current_participants - 1 
        WHERE id = OLD.challenge_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$;

-- Update update_poll_option_votes_with_anonymous function
CREATE OR REPLACE FUNCTION public.update_poll_option_votes_with_anonymous()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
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

-- Update increment_link_stat function
CREATE OR REPLACE FUNCTION public.increment_link_stat(p_link_token text, p_stat_type text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

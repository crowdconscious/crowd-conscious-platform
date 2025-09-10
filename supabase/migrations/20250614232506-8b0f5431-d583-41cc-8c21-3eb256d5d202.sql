
-- Fix search_path warnings for all functions
-- Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, user_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'user_type', 'free')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update has_role function
CREATE OR REPLACE FUNCTION public.has_role(user_id uuid, role_name user_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = $1 AND user_roles.role = $2
  );
$$;

-- Update update_post_interaction_counts function
CREATE OR REPLACE FUNCTION public.update_post_interaction_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.interaction_type = 'like' THEN
      UPDATE public.community_posts 
      SET likes_count = likes_count + 1 
      WHERE id = NEW.post_id;
    ELSIF NEW.interaction_type = 'share' THEN
      UPDATE public.community_posts 
      SET shares_count = shares_count + 1 
      WHERE id = NEW.post_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.interaction_type = 'like' THEN
      UPDATE public.community_posts 
      SET likes_count = likes_count - 1 
      WHERE id = OLD.post_id;
    ELSIF OLD.interaction_type = 'share' THEN
      UPDATE public.community_posts 
      SET shares_count = shares_count - 1 
      WHERE id = OLD.post_id;
    END IF;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Update update_post_reply_counts function
CREATE OR REPLACE FUNCTION public.update_post_reply_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.parent_post_id IS NOT NULL THEN
      UPDATE public.community_posts 
      SET replies_count = replies_count + 1 
      WHERE id = NEW.parent_post_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.parent_post_id IS NOT NULL THEN
      UPDATE public.community_posts 
      SET replies_count = replies_count - 1 
      WHERE id = OLD.parent_post_id;
    END IF;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Update update_poll_option_votes function
CREATE OR REPLACE FUNCTION public.update_poll_option_votes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.poll_options 
    SET votes_count = votes_count + 1 
    WHERE id = NEW.option_id;
    
    IF EXISTS (
      SELECT 1 FROM public.poll_votes 
      WHERE poll_id = NEW.poll_id 
      AND user_id = NEW.user_id 
      AND option_id != NEW.option_id
    ) THEN
      UPDATE public.poll_options 
      SET votes_count = votes_count - 1 
      WHERE id = (
        SELECT option_id FROM public.poll_votes 
        WHERE poll_id = NEW.poll_id 
        AND user_id = NEW.user_id 
        AND option_id != NEW.option_id
      );
      
      DELETE FROM public.poll_votes 
      WHERE poll_id = NEW.poll_id 
      AND user_id = NEW.user_id 
      AND option_id != NEW.option_id;
    END IF;
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.poll_options 
    SET votes_count = votes_count - 1 
    WHERE id = OLD.option_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Update handle_certification_approval function
CREATE OR REPLACE FUNCTION public.handle_certification_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    INSERT INTO public.business_certifications (business_id, certification_id, certificate_url)
    VALUES (NEW.business_id, NEW.certification_id, NEW.certificate_url)
    ON CONFLICT (business_id, certification_id) DO UPDATE 
    SET certificate_url = NEW.certificate_url;
    
    INSERT INTO public.community_posts (user_id, content, post_type)
    VALUES (
      NEW.applicant_id,
      'Just earned the ' || (SELECT name FROM public.certifications WHERE id = NEW.certification_id) || ' certification! 🎉',
      'post'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Update update_event_attendee_count function
CREATE OR REPLACE FUNCTION public.update_event_attendee_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.community_events 
    SET current_attendees = current_attendees + 1 
    WHERE id = NEW.event_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.community_events 
    SET current_attendees = current_attendees - 1 
    WHERE id = OLD.event_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

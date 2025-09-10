
-- Create table for poll votes to track individual user votes
CREATE TABLE public.poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID REFERENCES public.community_polls(id) ON DELETE CASCADE NOT NULL,
  option_id UUID REFERENCES public.poll_options(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(poll_id, user_id) -- One vote per user per poll
);

-- Enable RLS on poll_votes
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policy for poll_votes
CREATE POLICY "Users can view all poll votes" ON public.poll_votes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert their own votes" ON public.poll_votes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their own votes" ON public.poll_votes FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can manage all votes" ON public.poll_votes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Create function to update vote counts when votes are added/removed
CREATE OR REPLACE FUNCTION public.update_poll_option_votes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Increment vote count for the option
    UPDATE public.poll_options 
    SET votes_count = votes_count + 1 
    WHERE id = NEW.option_id;
    
    -- Decrement vote count for previous vote if user is changing their vote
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
      
      -- Remove the old vote
      DELETE FROM public.poll_votes 
      WHERE poll_id = NEW.poll_id 
      AND user_id = NEW.user_id 
      AND option_id != NEW.option_id;
    END IF;
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Decrement vote count for the option
    UPDATE public.poll_options 
    SET votes_count = votes_count - 1 
    WHERE id = OLD.option_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update vote counts
CREATE TRIGGER update_poll_votes_trigger
  AFTER INSERT OR DELETE ON public.poll_votes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_poll_option_votes();

-- Enable realtime for polls and related tables
ALTER TABLE public.community_polls REPLICA IDENTITY FULL;
ALTER TABLE public.poll_options REPLICA IDENTITY FULL;
ALTER TABLE public.poll_votes REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_polls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.poll_options;
ALTER PUBLICATION supabase_realtime ADD TABLE public.poll_votes;

-- Update RLS policies for community_polls to allow premium users to create polls
CREATE POLICY "Premium users can create polls" ON public.community_polls FOR INSERT TO authenticated 
WITH CHECK (
  auth.uid() = creator_id AND 
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND user_type = 'pro')
);


-- Create a table for community posts/activities
CREATE TABLE public.community_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL CHECK (char_length(content) <= 280),
  post_type TEXT NOT NULL DEFAULT 'post' CHECK (post_type IN ('post', 'tip', 'question')),
  parent_post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE NULL, -- For replies/threads
  likes_count INTEGER NOT NULL DEFAULT 0,
  replies_count INTEGER NOT NULL DEFAULT 0,
  shares_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on community posts
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

-- Create policies for community posts
CREATE POLICY "Anyone can view community posts" 
  ON public.community_posts 
  FOR SELECT 
  USING (true);

CREATE POLICY "Pro users can create posts" 
  ON public.community_posts 
  FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id AND 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND user_type = 'pro')
  );

CREATE POLICY "Users can update their own posts" 
  ON public.community_posts 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts" 
  ON public.community_posts 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create table for post interactions (likes, shares, etc.)
CREATE TABLE public.post_interactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('like', 'share')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id, interaction_type)
);

-- Enable RLS on post interactions
ALTER TABLE public.post_interactions ENABLE ROW LEVEL SECURITY;

-- Create policies for post interactions
CREATE POLICY "Anyone can view post interactions" 
  ON public.post_interactions 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own interactions" 
  ON public.post_interactions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own interactions" 
  ON public.post_interactions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create function to update post interaction counts
CREATE OR REPLACE FUNCTION update_post_interaction_counts()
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
$$ LANGUAGE plpgsql;

-- Create trigger for post interaction counts
CREATE TRIGGER post_interaction_counts_trigger
  AFTER INSERT OR DELETE ON public.post_interactions
  FOR EACH ROW
  EXECUTE FUNCTION update_post_interaction_counts();

-- Create function to update reply counts
CREATE OR REPLACE FUNCTION update_post_reply_counts()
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
$$ LANGUAGE plpgsql;

-- Create trigger for reply counts
CREATE TRIGGER post_reply_counts_trigger
  AFTER INSERT OR DELETE ON public.community_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_post_reply_counts();

-- Enable realtime for community posts
ALTER TABLE public.community_posts REPLICA IDENTITY FULL;
ALTER TABLE public.post_interactions REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_interactions;


-- Add text responses table for open-ended poll responses
CREATE TABLE public.poll_text_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poll_id UUID REFERENCES community_polls(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  response_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(poll_id, user_id)
);

-- Enable RLS for poll text responses
ALTER TABLE public.poll_text_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for text responses
CREATE POLICY "Anyone can view poll text responses" 
  ON public.poll_text_responses 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own text responses" 
  ON public.poll_text_responses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own text responses" 
  ON public.poll_text_responses 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Add activity interactions table for likes, shares, comments
CREATE TABLE public.activity_interactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('poll', 'event', 'achievement', 'share')),
  activity_id UUID NOT NULL,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('like', 'share', 'comment')),
  comment_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique index for likes and shares (only one per user per activity)
CREATE UNIQUE INDEX unique_user_activity_like_share 
ON public.activity_interactions (user_id, activity_id, interaction_type) 
WHERE interaction_type IN ('like', 'share');

-- Enable RLS for activity interactions
ALTER TABLE public.activity_interactions ENABLE ROW LEVEL SECURITY;

-- Create policies for activity interactions
CREATE POLICY "Anyone can view activity interactions" 
  ON public.activity_interactions 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own interactions" 
  ON public.activity_interactions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interactions" 
  ON public.activity_interactions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own interactions" 
  ON public.activity_interactions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Add event attendees table
CREATE TABLE public.event_attendees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID REFERENCES community_events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Enable RLS for event attendees
ALTER TABLE public.event_attendees ENABLE ROW LEVEL SECURITY;

-- Create policies for event attendees
CREATE POLICY "Anyone can view event attendees" 
  ON public.event_attendees 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can join events" 
  ON public.event_attendees 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave events" 
  ON public.event_attendees 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Add trigger to update event attendee count
CREATE OR REPLACE FUNCTION update_event_attendee_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_events 
    SET current_attendees = current_attendees + 1 
    WHERE id = NEW.event_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_events 
    SET current_attendees = current_attendees - 1 
    WHERE id = OLD.event_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER event_attendee_count_trigger
  AFTER INSERT OR DELETE ON public.event_attendees
  FOR EACH ROW EXECUTE FUNCTION update_event_attendee_count();

-- Enable RLS on community_events table
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;

-- Create policies for community events
CREATE POLICY "Anyone can view active events" 
  ON public.community_events 
  FOR SELECT 
  USING (status = 'upcoming' OR status = 'ongoing');

CREATE POLICY "Users can create events" 
  ON public.community_events 
  FOR INSERT 
  WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Event organizers can update their events" 
  ON public.community_events 
  FOR UPDATE 
  USING (auth.uid() = organizer_id);

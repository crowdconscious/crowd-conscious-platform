
-- Create community challenges table
CREATE TABLE public.community_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    organizer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    certification_id UUID REFERENCES public.certifications(id),
    status TEXT DEFAULT 'active',
    flyer_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create challenge participants table
CREATE TABLE public.challenge_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID NOT NULL REFERENCES public.community_challenges(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(challenge_id, user_id)
);

-- Enable RLS
ALTER TABLE public.community_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;

-- RLS policies for community_challenges
CREATE POLICY "Anyone can view challenges" ON public.community_challenges
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create challenges" ON public.community_challenges
    FOR INSERT WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Organizers can update their challenges" ON public.community_challenges
    FOR UPDATE USING (auth.uid() = organizer_id);

CREATE POLICY "Organizers can delete their challenges" ON public.community_challenges
    FOR DELETE USING (auth.uid() = organizer_id);

-- RLS policies for challenge_participants
CREATE POLICY "Anyone can view challenge participants" ON public.challenge_participants
    FOR SELECT USING (true);

CREATE POLICY "Users can join challenges" ON public.challenge_participants
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave challenges" ON public.challenge_participants
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_community_challenges_organizer ON public.community_challenges(organizer_id);
CREATE INDEX idx_community_challenges_dates ON public.community_challenges(start_date, end_date);
CREATE INDEX idx_challenge_participants_challenge ON public.challenge_participants(challenge_id);
CREATE INDEX idx_challenge_participants_user ON public.challenge_participants(user_id);

-- Add trigger to update current_participants count
CREATE OR REPLACE FUNCTION update_challenge_participants_count()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_challenge_participants_count
    AFTER INSERT OR DELETE ON public.challenge_participants
    FOR EACH ROW EXECUTE FUNCTION update_challenge_participants_count();

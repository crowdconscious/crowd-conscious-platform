
-- Create table for anonymous challenge participants
CREATE TABLE public.anonymous_challenge_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  challenge_id UUID NOT NULL REFERENCES public.community_challenges(id) ON DELETE CASCADE,
  link_token TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  commitment_message TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for the table
ALTER TABLE public.anonymous_challenge_participants ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anonymous inserts (for public participation)
CREATE POLICY "Allow anonymous challenge participation" 
  ON public.anonymous_challenge_participants 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy to allow reading own participation (optional, for confirmation)
CREATE POLICY "Allow reading challenge participation" 
  ON public.anonymous_challenge_participants 
  FOR SELECT 
  USING (true);

-- Create index for performance
CREATE INDEX idx_anonymous_challenge_participants_challenge_id ON public.anonymous_challenge_participants(challenge_id);
CREATE INDEX idx_anonymous_challenge_participants_link_token ON public.anonymous_challenge_participants(link_token);

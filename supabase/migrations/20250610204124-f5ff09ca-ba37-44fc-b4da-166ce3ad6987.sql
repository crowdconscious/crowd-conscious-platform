
-- Add poll_type column to community_polls table
ALTER TABLE public.community_polls 
ADD COLUMN poll_type TEXT DEFAULT 'multiple_choice' CHECK (poll_type IN ('multiple_choice', 'text_response'));

-- Update existing polls to have the default poll_type
UPDATE public.community_polls 
SET poll_type = 'multiple_choice' 
WHERE poll_type IS NULL;

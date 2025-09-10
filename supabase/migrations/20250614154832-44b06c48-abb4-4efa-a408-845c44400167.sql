
-- Update the feedback_type check constraint to include 'suggestion'
ALTER TABLE public.user_feedback 
DROP CONSTRAINT IF EXISTS user_feedback_feedback_type_check;

ALTER TABLE public.user_feedback 
ADD CONSTRAINT user_feedback_feedback_type_check 
CHECK (feedback_type IN ('brand', 'community', 'suggestion'));

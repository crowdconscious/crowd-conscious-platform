
-- Allow null values for rating column to support suggestion feedback without ratings
ALTER TABLE public.user_feedback 
ALTER COLUMN rating DROP NOT NULL;

-- Update the check constraint to allow null ratings or ratings between 1-5
ALTER TABLE public.user_feedback 
DROP CONSTRAINT IF EXISTS user_feedback_rating_check;

ALTER TABLE public.user_feedback 
ADD CONSTRAINT user_feedback_rating_check 
CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));

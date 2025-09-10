
-- Add new columns to the profiles table for enhanced profile features
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS postal_code TEXT,
ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT '{}';

-- Add a comment to describe the interests column
COMMENT ON COLUMN public.profiles.interests IS 'Array of certification IDs that represent user interests';

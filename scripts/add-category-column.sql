-- Add primary_category column to communities table
-- Run this directly in Supabase SQL Editor

-- Create category enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE community_category AS ENUM (
        'infrastructure',
        'education', 
        'health',
        'environment',
        'social'
    );
EXCEPTION
    WHEN duplicate_object THEN 
        RAISE NOTICE 'Type community_category already exists, skipping...';
END $$;

-- Add primary_category column
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS primary_category community_category;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_communities_primary_category 
ON public.communities(primary_category);

-- Add comment
COMMENT ON COLUMN public.communities.primary_category IS 
'Primary category for community classification and filtering';

-- Show confirmation
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'communities' 
  AND column_name = 'primary_category';



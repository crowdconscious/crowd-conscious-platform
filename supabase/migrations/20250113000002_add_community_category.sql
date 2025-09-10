-- Add primary_category column to communities table
-- This allows communities to be categorized for better discovery and filtering

-- Create category enum type if it doesn't exist
DO $$ BEGIN
    CREATE TYPE community_category AS ENUM (
        'infrastructure',
        'education', 
        'health',
        'environment',
        'social'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add primary_category column to communities table
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS primary_category community_category;

-- Create index for better filtering performance
CREATE INDEX IF NOT EXISTS idx_communities_primary_category 
ON public.communities(primary_category);

-- Update RLS policies to allow category filtering
-- (The existing policies should handle this automatically)

-- Add helpful comment
COMMENT ON COLUMN public.communities.primary_category IS 
'Primary category for community classification and filtering';

-- Set some default categories for existing communities if any exist
-- (This is safe to run even if no communities exist yet)
UPDATE public.communities 
SET primary_category = CASE 
    WHEN 'Clean Air' = ANY(core_values) OR 'Clean Water' = ANY(core_values) OR 'Zero Waste' = ANY(core_values) THEN 'environment'
    WHEN 'Safe Cities' = ANY(core_values) THEN 'infrastructure'
    WHEN 'Fair Trade' = ANY(core_values) THEN 'social'
    ELSE 'social' -- Default fallback
END
WHERE primary_category IS NULL;



-- Add primary_category field to communities table for better filtering and organization
-- This allows communities to be categorized beyond just their core values

-- Add the category column
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS primary_category TEXT 
CHECK (primary_category IN ('infrastructure', 'education', 'health', 'environment', 'social'));

-- Add an index for better filtering performance
CREATE INDEX IF NOT EXISTS idx_communities_category ON public.communities(primary_category);

-- Set default categories for existing communities based on their core values
UPDATE public.communities 
SET primary_category = CASE 
  WHEN 'Clean Air' = ANY(core_values) OR 'Clean Water' = ANY(core_values) OR 'Zero Waste' = ANY(core_values) THEN 'environment'
  WHEN 'Safe Cities' = ANY(core_values) THEN 'infrastructure' 
  WHEN 'Fair Trade' = ANY(core_values) THEN 'social'
  ELSE 'social' -- default fallback
END
WHERE primary_category IS NULL;

COMMENT ON COLUMN public.communities.primary_category IS 'Primary focus category for the community - used for filtering and organization';



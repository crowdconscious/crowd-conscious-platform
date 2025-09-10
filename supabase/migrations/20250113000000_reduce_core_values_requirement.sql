-- Reduce core values requirement from 3 to 1
-- This migration makes community creation more accessible

-- Remove the old constraint
ALTER TABLE public.communities DROP CONSTRAINT IF EXISTS communities_core_values_check;

-- Add new constraint requiring only 1 core value
ALTER TABLE public.communities ADD CONSTRAINT communities_core_values_check 
    CHECK (array_length(core_values, 1) >= 1);

-- Update any existing communities that might have issues (shouldn't be any)
UPDATE public.communities 
SET core_values = ARRAY['sustainability'] 
WHERE array_length(core_values, 1) < 1;

COMMENT ON COLUMN public.communities.core_values IS 'Core values array - minimum 1 required (changed from 3)';



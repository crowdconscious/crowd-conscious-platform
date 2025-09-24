-- Ensure all required columns exist for community profile functionality
-- Run this in your Supabase SQL editor if profile saving still has issues

-- Add website_url column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public'
                   AND table_name = 'communities' 
                   AND column_name = 'website_url') THEN
        ALTER TABLE public.communities ADD COLUMN website_url TEXT;
        COMMENT ON COLUMN public.communities.website_url IS 'Community website URL';
    END IF;
END $$;

-- Add location_address column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public'
                   AND table_name = 'communities' 
                   AND column_name = 'location_address') THEN
        ALTER TABLE public.communities ADD COLUMN location_address TEXT;
        COMMENT ON COLUMN public.communities.location_address IS 'Human-readable address of community location';
    END IF;
END $$;

-- Verify the columns exist
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public'
AND table_name = 'communities' 
AND column_name IN ('logo_url', 'website_url', 'location_address')
ORDER BY column_name;

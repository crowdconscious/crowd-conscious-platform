-- Add missing columns to communities table
-- Run this in your Supabase SQL editor

-- Add logo_url column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'communities' 
                   AND column_name = 'logo_url') THEN
        ALTER TABLE public.communities ADD COLUMN logo_url TEXT;
        COMMENT ON COLUMN public.communities.logo_url IS 'URL to community logo image';
    END IF;
END $$;

-- Add location_address column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'communities' 
                   AND column_name = 'location_address') THEN
        ALTER TABLE public.communities ADD COLUMN location_address TEXT;
        COMMENT ON COLUMN public.communities.location_address IS 'Human-readable address of community location';
    END IF;
END $$;

-- Add website_url column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'communities' 
                   AND column_name = 'website_url') THEN
        ALTER TABLE public.communities ADD COLUMN website_url TEXT;
        COMMENT ON COLUMN public.communities.website_url IS 'Community website URL';
    END IF;
END $$;

-- Add location_coordinates column if it doesn't exist (PostGIS geography type)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'communities' 
                   AND column_name = 'location_coordinates') THEN
        ALTER TABLE public.communities ADD COLUMN location_coordinates GEOGRAPHY(POINT, 4326);
        COMMENT ON COLUMN public.communities.location_coordinates IS 'PostGIS geographic coordinates of community location';
    END IF;
END $$;

-- Verify the columns were added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'communities' 
AND column_name IN ('logo_url', 'location_address', 'website_url', 'location_coordinates')
ORDER BY column_name;

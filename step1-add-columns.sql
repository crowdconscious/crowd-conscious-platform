-- STEP 1: Add missing columns to communities table
-- Run this first in Supabase SQL editor

-- Add logo_url column
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Add website_url column  
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS website_url TEXT;

-- Add location_address column
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS location_address TEXT;

-- Enable PostGIS extension (required for location coordinates)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add location_coordinates column
ALTER TABLE public.communities ADD COLUMN IF NOT EXISTS location_coordinates GEOGRAPHY(POINT, 4326);

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities' 
AND column_name IN ('logo_url', 'website_url', 'location_address', 'location_coordinates')
ORDER BY column_name;

-- FINAL DATABASE FIX - Run this to solve all remaining issues
-- Execute this in your Supabase SQL editor

-- 1. First, ensure all required columns exist
DO $$ 
BEGIN
    -- Add logo_url column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' AND table_name = 'communities' 
                   AND column_name = 'logo_url') THEN
        ALTER TABLE public.communities ADD COLUMN logo_url TEXT;
    END IF;

    -- Add website_url column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' AND table_name = 'communities' 
                   AND column_name = 'website_url') THEN
        ALTER TABLE public.communities ADD COLUMN website_url TEXT;
    END IF;

    -- Add location_address column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' AND table_name = 'communities' 
                   AND column_name = 'location_address') THEN
        ALTER TABLE public.communities ADD COLUMN location_address TEXT;
    END IF;

    -- Add location_coordinates column (PostGIS)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' AND table_name = 'communities' 
                   AND column_name = 'location_coordinates') THEN
        -- Enable PostGIS if not already enabled
        CREATE EXTENSION IF NOT EXISTS postgis;
        ALTER TABLE public.communities ADD COLUMN location_coordinates GEOGRAPHY(POINT, 4326);
    END IF;
END $$;

-- 2. Fix your founder role (ensure you're the founder of your community)
UPDATE community_stakeholders 
SET role = 'founder', voting_power = 10
WHERE user_id IN (
  SELECT c.creator_id 
  FROM communities c 
  WHERE c.id = community_stakeholders.community_id
) 
AND role != 'founder';

-- Insert missing founder records for creators who don't have stakeholder entries
INSERT INTO community_stakeholders (community_id, user_id, role, voting_power, is_active)
SELECT 
  c.id as community_id,
  c.creator_id as user_id,
  'founder' as role,
  10 as voting_power,
  true as is_active
FROM communities c
WHERE NOT EXISTS (
  SELECT 1 FROM community_stakeholders cs 
  WHERE cs.community_id = c.id 
  AND cs.user_id = c.creator_id
)
AND c.creator_id IS NOT NULL;

-- 3. Test update on your community to make sure it works
-- This will attempt to update your community name with the same value (safe test)
DO $$
DECLARE
    test_community_id uuid;
    test_result record;
BEGIN
    -- Get your community ID (assumes you have one community)
    SELECT id INTO test_community_id 
    FROM communities 
    WHERE creator_id = auth.uid() 
    LIMIT 1;
    
    IF test_community_id IS NOT NULL THEN
        -- Test update
        UPDATE communities 
        SET name = name  -- Safe: setting name to same value
        WHERE id = test_community_id
        RETURNING * INTO test_result;
        
        IF test_result.id IS NOT NULL THEN
            RAISE NOTICE 'SUCCESS: Community update test passed for community %', test_community_id;
        ELSE
            RAISE NOTICE 'ERROR: Community update test failed - no data returned';
        END IF;
    ELSE
        RAISE NOTICE 'INFO: No community found for current user';
    END IF;
END $$;

-- 4. Verify everything is working
SELECT 
    'Communities table columns check' as check_type,
    string_agg(column_name, ', ') as available_columns
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities' 
AND column_name IN ('logo_url', 'website_url', 'location_address', 'location_coordinates')

UNION ALL

SELECT 
    'Your founder role check' as check_type,
    CASE 
        WHEN count(*) > 0 THEN 'You have founder role ✅'
        ELSE 'Missing founder role ❌'
    END as available_columns
FROM community_stakeholders cs
JOIN communities c ON c.id = cs.community_id
WHERE cs.user_id = auth.uid() 
AND cs.role = 'founder' 
AND cs.is_active = true;

-- Enhance community location support for map feature
-- This migration ensures communities have proper location data for the map

-- Enable PostGIS if not already enabled
CREATE EXTENSION IF NOT EXISTS postgis;

-- Ensure communities table has location fields
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS location_coordinates GEOGRAPHY(POINT, 4326);

ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS location_address TEXT;

-- Add spatial index for performance
CREATE INDEX IF NOT EXISTS idx_communities_location_coords 
ON public.communities USING GIST(location_coordinates);

-- Add index for location address searches
CREATE INDEX IF NOT EXISTS idx_communities_location_address 
ON public.communities USING GIN(to_tsvector('english', location_address));

-- Function to get communities for map with location and needs data
CREATE OR REPLACE FUNCTION get_communities_for_map(
  filter_core_values TEXT[] DEFAULT NULL,
  filter_need_category TEXT DEFAULT NULL,
  filter_min_funding DECIMAL DEFAULT NULL,
  filter_max_funding DECIMAL DEFAULT NULL,
  filter_urgent_only BOOLEAN DEFAULT FALSE
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  core_values TEXT[],
  location_coordinates GEOGRAPHY,
  location_address TEXT,
  member_count INTEGER,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  needs JSONB
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.description,
    c.core_values,
    c.location_coordinates,
    c.location_address,
    c.member_count,
    c.is_active,
    c.created_at,
    CASE 
      WHEN c.location_coordinates IS NOT NULL 
      THEN ST_Y(c.location_coordinates::geometry)
      ELSE NULL
    END as latitude,
    CASE 
      WHEN c.location_coordinates IS NOT NULL 
      THEN ST_X(c.location_coordinates::geometry)
      ELSE NULL
    END as longitude,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', cn.id,
          'title', cn.title,
          'description', cn.description,
          'category', cn.category,
          'funding_goal', cn.funding_goal,
          'current_funding', cn.current_funding,
          'priority', cn.priority,
          'status', cn.status,
          'deadline', cn.deadline
        )
      ) FILTER (WHERE cn.id IS NOT NULL),
      '[]'::jsonb
    ) as needs
  FROM public.communities c
  LEFT JOIN public.community_needs cn ON c.id = cn.community_id
    AND cn.status IN ('draft', 'proposed', 'validated', 'funded', 'in_progress')
    AND (filter_need_category IS NULL OR cn.category = filter_need_category)
    AND (filter_min_funding IS NULL OR cn.funding_goal >= filter_min_funding)
    AND (filter_max_funding IS NULL OR cn.funding_goal <= filter_max_funding)
    AND (filter_urgent_only = FALSE OR cn.priority IN ('critical', 'high'))
  WHERE c.is_active = TRUE
    AND c.location_coordinates IS NOT NULL
    AND (filter_core_values IS NULL OR c.core_values && filter_core_values)
  GROUP BY c.id, c.name, c.description, c.core_values, c.location_coordinates, 
           c.location_address, c.member_count, c.is_active, c.created_at
  HAVING (
    filter_need_category IS NULL 
    OR filter_min_funding IS NULL 
    OR filter_max_funding IS NULL 
    OR filter_urgent_only = FALSE
    OR COUNT(cn.id) > 0
  )
  ORDER BY c.created_at DESC
  LIMIT 100;
END;
$$;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_communities_for_map TO authenticated;

-- Sample location data for testing (you can remove this after adding real data)
-- Update some existing communities with sample coordinates
UPDATE public.communities 
SET 
  location_coordinates = ST_GeogFromText('POINT(-122.4194 37.7749)'),
  location_address = 'San Francisco, CA, USA'
WHERE name ILIKE '%san francisco%' OR name ILIKE '%sf%'
  AND location_coordinates IS NULL;

UPDATE public.communities 
SET 
  location_coordinates = ST_GeogFromText('POINT(-118.2437 34.0522)'),
  location_address = 'Los Angeles, CA, USA'
WHERE name ILIKE '%los angeles%' OR name ILIKE '%la%'
  AND location_coordinates IS NULL;

UPDATE public.communities 
SET 
  location_coordinates = ST_GeogFromText('POINT(-87.6298 41.8781)'),
  location_address = 'Chicago, IL, USA'
WHERE name ILIKE '%chicago%'
  AND location_coordinates IS NULL;

UPDATE public.communities 
SET 
  location_coordinates = ST_GeogFromText('POINT(-74.0060 40.7128)'),
  location_address = 'New York, NY, USA'
WHERE name ILIKE '%new york%' OR name ILIKE '%nyc%'
  AND location_coordinates IS NULL;

-- Add some sample communities with location data if no communities exist
INSERT INTO public.communities (
  name, 
  description, 
  core_values, 
  location_coordinates, 
  location_address,
  member_count,
  is_active,
  created_at
) VALUES 
(
  'Green Tech Bay Area',
  'Community focused on sustainable technology solutions and clean energy initiatives in the San Francisco Bay Area.',
  ARRAY['Clean Air', 'Zero Waste', 'Fair Trade'],
  ST_GeogFromText('POINT(-122.4194 37.7749)'),
  'San Francisco, CA, USA',
  125,
  TRUE,
  NOW()
),
(
  'Austin Climate Action',
  'Local community working on climate resilience and sustainable transportation in Austin, Texas.',
  ARRAY['Clean Air', 'Safe Cities'],
  ST_GeogFromText('POINT(-97.7431 30.2672)'),
  'Austin, TX, USA',
  89,
  TRUE,
  NOW()
),
(
  'Portland Green Spaces',
  'Community dedicated to urban gardening, green infrastructure, and environmental education.',
  ARRAY['Clean Water', 'Zero Waste'],
  ST_GeogFromText('POINT(-122.6784 45.5152)'),
  'Portland, OR, USA',
  203,
  TRUE,
  NOW()
)
ON CONFLICT (name) DO NOTHING;

-- Add sample community needs for the sample communities
INSERT INTO public.community_needs (
  community_id,
  title,
  description,
  category,
  funding_goal,
  current_funding,
  priority,
  status,
  deadline,
  created_at
) 
SELECT 
  c.id,
  'Solar Panel Installation',
  'Fund solar panels for our community center to reduce carbon footprint and energy costs.',
  'environment',
  15000.00,
  3500.00,
  'high',
  'validated',
  NOW() + interval '60 days',
  NOW()
FROM public.communities c 
WHERE c.name = 'Green Tech Bay Area'
ON CONFLICT DO NOTHING;

INSERT INTO public.community_needs (
  community_id,
  title,
  description,
  category,
  funding_goal,
  current_funding,
  priority,
  status,
  deadline,
  created_at
) 
SELECT 
  c.id,
  'Electric Bike Share Program',
  'Launch a community electric bike sharing program to reduce car dependency.',
  'infrastructure',
  25000.00,
  8200.00,
  'critical',
  'validated',
  NOW() + interval '45 days',
  NOW()
FROM public.communities c 
WHERE c.name = 'Austin Climate Action'
ON CONFLICT DO NOTHING;

INSERT INTO public.community_needs (
  community_id,
  title,
  description,
  category,
  funding_goal,
  current_funding,
  priority,
  status,
  deadline,
  created_at
) 
SELECT 
  c.id,
  'Community Garden Expansion',
  'Expand our urban garden to include educational spaces and composting facilities.',
  'education',
  8500.00,
  1200.00,
  'medium',
  'validated',
  NOW() + interval '90 days',
  NOW()
FROM public.communities c 
WHERE c.name = 'Portland Green Spaces'
ON CONFLICT DO NOTHING;



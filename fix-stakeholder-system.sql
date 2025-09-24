-- Complete fix for the stakeholder system inconsistencies
-- Run this in your Supabase SQL editor

-- 1. First, ensure all creators have proper founder roles
-- Check if the creator_id in communities matches user_id in stakeholders as founder
UPDATE community_stakeholders 
SET role = 'founder', voting_power = 10
WHERE user_id IN (
  SELECT c.creator_id 
  FROM communities c 
  WHERE c.id = community_stakeholders.community_id
) 
AND role != 'founder';

-- 2. Insert missing founder records for creators who don't have stakeholder entries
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

-- 3. Create a unified function that always assigns founder role correctly
CREATE OR REPLACE FUNCTION handle_community_creation_unified(
  p_name text,
  p_description text,
  p_creator_id uuid,
  p_core_values text[],
  p_logo_url text DEFAULT NULL,
  p_location_address text DEFAULT NULL,
  p_location_latitude numeric DEFAULT NULL,
  p_location_longitude numeric DEFAULT NULL,
  p_website_url text DEFAULT NULL,
  p_image_url text DEFAULT NULL,
  p_invitation_rules jsonb DEFAULT '{"type": "open"}'::jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_community_id uuid;
BEGIN
  -- Validate core values (at least 3)
  IF array_length(p_core_values, 1) < 3 THEN
    RAISE EXCEPTION 'At least 3 core values required';
  END IF;

  -- Create community with all fields
  INSERT INTO communities (
    name, description, creator_id, core_values, 
    logo_url, location_address, website_url, image_url,
    invitation_rules, member_count, is_active,
    location_coordinates
  ) VALUES (
    p_name, p_description, p_creator_id, p_core_values,
    p_logo_url, p_location_address, p_website_url, p_image_url,
    p_invitation_rules, 1, true,
    CASE 
      WHEN p_location_latitude IS NOT NULL AND p_location_longitude IS NOT NULL
      THEN ST_SetSRID(ST_MakePoint(p_location_longitude, p_location_latitude), 4326)::geography
      ELSE NULL
    END
  ) RETURNING id INTO v_community_id;

  -- ALWAYS add creator as founder with high voting power
  INSERT INTO community_stakeholders (
    community_id, user_id, role, voting_power, is_active
  ) VALUES (
    v_community_id, p_creator_id, 'founder', 10, true
  );

  RETURN v_community_id;
END;
$$;

-- 4. Verify the fix worked
SELECT 
  c.name as community_name,
  c.creator_id,
  cs.user_id as stakeholder_user_id,
  cs.role,
  cs.voting_power,
  CASE 
    WHEN c.creator_id = cs.user_id AND cs.role = 'founder' THEN '✅ CORRECT'
    WHEN c.creator_id = cs.user_id AND cs.role != 'founder' THEN '❌ WRONG ROLE'
    ELSE '❓ NO MATCH'
  END as status
FROM communities c
LEFT JOIN community_stakeholders cs ON c.id = cs.community_id AND c.creator_id = cs.user_id
WHERE c.creator_id IS NOT NULL
ORDER BY c.created_at DESC;

-- Update community creation function to include location data
-- This ensures new communities have proper location coordinates for the map

-- Drop the existing function 
DROP FUNCTION IF EXISTS handle_community_creation(text, text, uuid, text[], text, jsonb, jsonb);

-- Create updated function with location parameters
CREATE OR REPLACE FUNCTION handle_community_creation(
  p_name text,
  p_description text,
  p_creator_id uuid,
  p_core_values text[],
  p_image_url text DEFAULT NULL,
  p_invitation_rules jsonb DEFAULT '{"type": "open"}'::jsonb,
  p_questionnaire jsonb DEFAULT NULL,
  p_location_address text DEFAULT NULL,
  p_location_latitude numeric DEFAULT NULL,
  p_location_longitude numeric DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_community_id uuid;
  v_location_point geography;
BEGIN
  -- Validate core values (at least 3)
  IF array_length(p_core_values, 1) < 3 THEN
    RAISE EXCEPTION 'At least 3 core values required';
  END IF;

  -- Create geography point from coordinates if provided
  IF p_location_latitude IS NOT NULL AND p_location_longitude IS NOT NULL THEN
    v_location_point := ST_SetSRID(ST_MakePoint(p_location_longitude, p_location_latitude), 4326)::geography;
  END IF;

  -- Create community with location data
  INSERT INTO communities (
    name, description, creator_id, core_values, 
    image_url, invitation_rules, member_count,
    location_address, location_coordinates
  ) VALUES (
    p_name, p_description, p_creator_id, p_core_values,
    p_image_url, p_invitation_rules, 1,
    p_location_address, v_location_point
  ) RETURNING id INTO v_community_id;

  -- Add creator as founder in community_stakeholders
  INSERT INTO community_stakeholders (
    community_id, user_id, role, voting_power
  ) VALUES (
    v_community_id, p_creator_id, 'founder', 10
  );

  -- Create questionnaire if provided
  IF p_questionnaire IS NOT NULL THEN
    INSERT INTO community_questionnaires (
      community_id, questions, passing_score
    ) VALUES (
      v_community_id, 
      p_questionnaire->'questions', 
      COALESCE((p_questionnaire->>'passing_score')::integer, 70)
    );
  END IF;

  RETURN v_community_id;
END;
$$;

-- Add comment for documentation
COMMENT ON FUNCTION handle_community_creation IS 
'Creates a new community with location data, stakeholder relationship, and optional questionnaire';

-- Function to update community location coordinates
CREATE OR REPLACE FUNCTION update_community_location(
  community_id uuid,
  latitude numeric,
  longitude numeric
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE communities
  SET location_coordinates = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
  WHERE id = community_id;
END;
$$;

COMMENT ON FUNCTION update_community_location IS 
'Updates a community location coordinates using PostGIS';

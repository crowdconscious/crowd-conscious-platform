-- First drop the existing function to change its return type
DROP FUNCTION IF EXISTS get_conscious_brands_for_map();

-- CORRECTED: Create function to handle community creation
CREATE OR REPLACE FUNCTION handle_community_creation(
  p_name text,
  p_description text,
  p_creator_id uuid,
  p_core_values text[],
  p_image_url text DEFAULT NULL,
  p_invitation_rules jsonb DEFAULT '{"type": "open"}'::jsonb,
  p_questionnaire jsonb DEFAULT NULL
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

  -- Create community
  INSERT INTO communities (
    name, description, creator_id, core_values, 
    image_url, invitation_rules, member_count
  ) VALUES (
    p_name, p_description, p_creator_id, p_core_values,
    p_image_url, p_invitation_rules, 1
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

-- CORRECTED: Create function to handle brand sponsorship
CREATE OR REPLACE FUNCTION create_brand_sponsorship(
  p_brand_id uuid,
  p_community_id uuid,
  p_need_id uuid,
  p_amount numeric
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sponsorship_id uuid;
  v_commission numeric;
BEGIN
  -- Verify brand user type
  IF NOT EXISTS (
    SELECT 1 FROM users 
    WHERE id = p_brand_id AND user_type = 'brand'
  ) THEN
    RAISE EXCEPTION 'User is not a brand';
  END IF;

  -- Calculate 15% commission
  v_commission := p_amount * 0.15;

  -- Create sponsorship record
  INSERT INTO brand_sponsorships (
    brand_id, community_id, need_id, amount, commission, status
  ) VALUES (
    p_brand_id, p_community_id, p_need_id, p_amount, v_commission, 'pending'
  ) RETURNING id INTO v_sponsorship_id;

  RETURN v_sponsorship_id;
END;
$$;

-- CORRECTED: Approve brand sponsorship
CREATE OR REPLACE FUNCTION approve_brand_sponsorship(
  p_sponsorship_id uuid,
  p_approved_by uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sponsorship record;
  v_community_receives numeric;
BEGIN
  -- Get sponsorship details
  SELECT * INTO v_sponsorship
  FROM brand_sponsorships
  WHERE id = p_sponsorship_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending sponsorship not found';
  END IF;

  -- Calculate amount after commission
  v_community_receives := v_sponsorship.amount - v_sponsorship.commission;

  -- Update sponsorship status
  UPDATE brand_sponsorships 
  SET status = 'approved' 
  WHERE id = p_sponsorship_id;

  -- Update community need funding
  UPDATE community_needs
  SET current_funding = current_funding + v_community_receives
  WHERE id = v_sponsorship.need_id;

  -- Update community treasury
  UPDATE communities 
  SET treasury_amount = treasury_amount + v_community_receives
  WHERE id = v_sponsorship.community_id;

  -- Create brand certification
  INSERT INTO brand_certifications (
    brand_id, community_id, sponsorship_id,
    certification_level, impact_report
  ) VALUES (
    v_sponsorship.brand_id,
    v_sponsorship.community_id,
    p_sponsorship_id,
    'Bronze', -- You can make this dynamic based on amount
    jsonb_build_object(
      'sponsorship_amount', v_sponsorship.amount,
      'commission', v_sponsorship.commission,
      'community_received', v_community_receives
    )
  );

  -- Update brand verification status (first certification)
  UPDATE users 
  SET is_conscious_verified = true 
  WHERE id = v_sponsorship.brand_id 
    AND user_type = 'brand'
    AND NOT is_conscious_verified;
END;
$$;

-- CORRECTED: Get conscious brands for map
CREATE OR REPLACE FUNCTION get_conscious_brands_for_map()
RETURNS TABLE (
  id uuid,
  brand_name text,
  brand_address text,
  brand_location json,
  certification_count bigint,
  communities text[]
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.brand_name,
    u.brand_address,
    ST_AsGeoJSON(u.brand_location)::json as brand_location,
    COUNT(DISTINCT bc.id) as certification_count,
    ARRAY_AGG(DISTINCT c.name) as communities
  FROM users u
  INNER JOIN brand_certifications bc ON u.id = bc.brand_id
  INNER JOIN communities c ON bc.community_id = c.id
  WHERE u.user_type = 'brand' 
    AND u.is_conscious_verified = true
    AND u.brand_location IS NOT NULL
  GROUP BY u.id, u.brand_name, u.brand_address, u.brand_location;
END;
$$;

-- CORRECTED: Get sponsorship opportunities
CREATE OR REPLACE FUNCTION get_sponsorship_opportunities(p_brand_id uuid DEFAULT NULL)
RETURNS TABLE (
  community_id uuid,
  community_name text,
  community_description text,
  need_id uuid,
  need_title text,
  need_description text,
  funding_goal numeric,
  current_funding numeric,
  member_count integer
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.description,
    cn.id,
    cn.title,
    cn.description,
    cn.funding_goal,
    cn.current_funding,
    c.member_count
  FROM communities c
  JOIN community_needs cn ON c.id = cn.community_id
  WHERE c.is_active = true
    AND cn.status IN ('proposed', 'validated')
    AND cn.funding_goal > cn.current_funding
    AND (p_brand_id IS NULL OR NOT EXISTS (
      SELECT 1 FROM brand_sponsorships bs 
      WHERE bs.brand_id = p_brand_id 
        AND bs.need_id = cn.id
        AND bs.status IN ('pending', 'approved')
    ))
  ORDER BY c.member_count DESC, cn.created_at DESC;
END;
$$;

-- Helper function to extract coordinates from geography point
CREATE OR REPLACE FUNCTION get_brand_coordinates(p_brand_id uuid)
RETURNS TABLE (latitude float8, longitude float8)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ST_Y(brand_location::geometry) as latitude,
    ST_X(brand_location::geometry) as longitude
  FROM users
  WHERE id = p_brand_id AND brand_location IS NOT NULL;
END;
$$;
-- Function to validate and join community
CREATE OR REPLACE FUNCTION join_community(
  p_user_id uuid,
  p_community_id uuid,
  p_questionnaire_responses jsonb DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation_rules jsonb;
  v_application_id uuid;
BEGIN
  -- Get community rules
  SELECT invitation_rules INTO v_invitation_rules
  FROM communities WHERE id = p_community_id;

  -- Check if already member
  IF EXISTS (
    SELECT 1 FROM community_stakeholders 
    WHERE community_id = p_community_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'Already a member of this community';
  END IF;

  -- Handle based on invitation type
  CASE v_invitation_rules->>'type'
    WHEN 'open' THEN
      -- Direct join
      INSERT INTO community_stakeholders (community_id, user_id, role)
      VALUES (p_community_id, p_user_id, 'member');
      
      -- Update member count
      UPDATE communities 
      SET member_count = member_count + 1 
      WHERE id = p_community_id;
      
    WHEN 'application' THEN
      -- Create application
      INSERT INTO community_applications (
        community_id, user_id, questionnaire_responses, status
      ) VALUES (
        p_community_id, p_user_id, p_questionnaire_responses, 'pending'
      ) RETURNING id INTO v_application_id;
      
    ELSE
      RAISE EXCEPTION 'Community is invite-only';
  END CASE;
END;
$$;

-- Function to create action with validation
CREATE OR REPLACE FUNCTION create_community_action(
  p_community_id uuid,
  p_created_by uuid,
  p_type text,
  p_title text,
  p_description text,
  p_impact_metrics jsonb,
  p_required_validations integer DEFAULT 3,
  p_start_date timestamptz DEFAULT NULL,
  p_end_date timestamptz DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_action_id uuid;
  v_user_role text;
BEGIN
  -- Check if user has permission
  SELECT role INTO v_user_role
  FROM community_stakeholders
  WHERE community_id = p_community_id AND user_id = p_created_by;
  
  IF v_user_role IS NULL THEN
    RAISE EXCEPTION 'Not a member of this community';
  END IF;

  -- Create action
  INSERT INTO actions (
    community_id, created_by, type, title, description,
    impact_metrics, required_validations, status,
    start_date, end_date
  ) VALUES (
    p_community_id, p_created_by, p_type, p_title, p_description,
    p_impact_metrics, p_required_validations, 'proposed',
    p_start_date, p_end_date
  ) RETURNING id INTO v_action_id;

  RETURN v_action_id;
END;
$$;
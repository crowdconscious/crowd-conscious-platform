-- Drop the existing join_community function
DROP FUNCTION IF EXISTS public.join_community(uuid, uuid);

-- Create the new join_community RPC function
CREATE OR REPLACE FUNCTION public.join_community(
  p_user_id uuid,
  p_community_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation_rules jsonb;
BEGIN
  -- Check if already a member
  IF EXISTS (
    SELECT 1 FROM community_stakeholders 
    WHERE community_id = p_community_id 
    AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'Already a member of this community';
  END IF;

  -- Get community rules
  SELECT invitation_rules INTO v_invitation_rules
  FROM communities 
  WHERE id = p_community_id;

  -- Check if community exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Community not found';
  END IF;

  -- For now, allow direct joining for all communities
  -- (you can add application logic later)
  INSERT INTO community_stakeholders (
    community_id, 
    user_id, 
    role,
    voting_power,
    joined_at
  ) VALUES (
    p_community_id, 
    p_user_id, 
    'member',
    1,
    now()
  );

  -- Update member count
  UPDATE communities 
  SET member_count = member_count + 1,
      updated_at = now()
  WHERE id = p_community_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.join_community(uuid, uuid) TO authenticated;
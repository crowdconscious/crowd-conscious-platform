-- Secure materialized views by revoking public access
-- This prevents them from being exposed via the API
REVOKE ALL ON community_stats FROM anon, authenticated;
REVOKE ALL ON business_analytics FROM anon, authenticated;

-- Grant specific access only to functions that need them
GRANT SELECT ON community_stats TO postgres;
GRANT SELECT ON business_analytics TO postgres;

-- Update the optimized community dashboard function to use proper security
CREATE OR REPLACE FUNCTION get_community_dashboard_optimized(p_user_id uuid)
RETURNS TABLE(
  community_id uuid,
  community_name text,
  member_count bigint,
  action_count bigint,
  completed_actions bigint,
  total_funding numeric,
  user_role text,
  is_active boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify user exists
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  RETURN QUERY
  SELECT 
    cs.id,
    cs.name,
    cs.member_count,
    cs.action_count,
    cs.completed_actions,
    cs.total_funding,
    stake.role::text,
    cs.is_active
  FROM community_stats cs
  INNER JOIN community_stakeholders stake ON cs.id = stake.community_id
  WHERE stake.user_id = p_user_id
    AND cs.is_active = true
  ORDER BY cs.member_count DESC, cs.action_count DESC;
END;
$$;

-- Function to get business analytics (secured)
CREATE OR REPLACE FUNCTION get_business_analytics_optimized(p_business_id uuid, p_user_id uuid)
RETURNS TABLE(
  business_id uuid,
  business_name text,
  member_count bigint,
  certification_count bigint,
  active_offers bigint,
  rating numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify user has access to this business
  IF NOT EXISTS (
    SELECT 1 FROM business_members 
    WHERE business_id = p_business_id 
      AND user_id = p_user_id 
      AND status = 'accepted'
      AND role IN ('owner', 'admin')
  ) AND NOT EXISTS (
    SELECT 1 FROM business_locations 
    WHERE id = p_business_id AND owner_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'Access denied to business analytics';
  END IF;

  RETURN QUERY
  SELECT 
    ba.id,
    ba.name,
    ba.member_count,
    ba.certification_count,
    ba.active_offers,
    ba.rating
  FROM business_analytics ba
  WHERE ba.id = p_business_id;
END;
$$;
-- Performance indexes for frequently queried columns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_communities_active ON communities(is_active);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_communities_created_at ON communities(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_actions_status ON actions(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_actions_community_status ON actions(community_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_brand_certifications_brand ON brand_certifications(brand_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_community_stakeholders_user ON community_stakeholders(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_community_stakeholders_community ON community_stakeholders(community_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certification_applications_status ON certification_applications(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_business_locations_status ON business_locations(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_business_members_business_status ON business_members(business_id, status);

-- Composite indexes for common query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_communities_active_created ON communities(is_active, created_at DESC) WHERE is_active = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_actions_community_created ON actions(community_id, created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_stakeholders_user_role ON community_stakeholders(user_id, role);

-- Create materialized view for community statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS community_stats AS
SELECT 
  c.id,
  c.name,
  c.description,
  c.is_active,
  c.created_at,
  COUNT(DISTINCT cs.user_id) FILTER (WHERE cs.user_id IS NOT NULL) as member_count,
  COUNT(DISTINCT a.id) FILTER (WHERE a.id IS NOT NULL) as action_count,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status = 'completed') as completed_actions,
  COUNT(DISTINCT cn.id) FILTER (WHERE cn.id IS NOT NULL) as needs_count,
  COALESCE(SUM(cn.current_funding), 0) as total_funding,
  COALESCE(SUM(cn.funding_goal), 0) as total_funding_goal,
  c.updated_at as last_updated
FROM communities c
LEFT JOIN community_stakeholders cs ON c.id = cs.community_id
LEFT JOIN actions a ON c.id = a.community_id
LEFT JOIN community_needs cn ON c.id = cn.community_id
GROUP BY c.id, c.name, c.description, c.is_active, c.created_at, c.updated_at;

-- Create unique index on materialized view for concurrent refresh
CREATE UNIQUE INDEX IF NOT EXISTS idx_community_stats_id ON community_stats(id);

-- Function to refresh community stats
CREATE OR REPLACE FUNCTION refresh_community_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Refresh the materialized view concurrently to avoid locking
  REFRESH MATERIALIZED VIEW CONCURRENTLY community_stats;
  
  RAISE NOTICE 'Community stats refreshed at %', now();
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error and re-raise
    RAISE NOTICE 'Error refreshing community stats: %', SQLERRM;
    RAISE;
END;
$$;

-- Create materialized view for business analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS business_analytics AS
SELECT 
  bl.id,
  bl.name,
  bl.category_id,
  bl.status,
  bl.created_at,
  COUNT(DISTINCT bm.user_id) FILTER (WHERE bm.status = 'accepted') as member_count,
  COUNT(DISTINCT bc.certification_id) as certification_count,
  COUNT(DISTINCT bo.id) FILTER (WHERE bo.is_active = true) as active_offers,
  bl.rating,
  bl.updated_at as last_updated
FROM business_locations bl
LEFT JOIN business_members bm ON bl.id = bm.business_id
LEFT JOIN business_certifications bc ON bl.id = bc.business_id
LEFT JOIN business_offers bo ON bl.id = bo.business_id
GROUP BY bl.id, bl.name, bl.category_id, bl.status, bl.created_at, bl.rating, bl.updated_at;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX IF NOT EXISTS idx_business_analytics_id ON business_analytics(id);

-- Function to refresh business analytics
CREATE OR REPLACE FUNCTION refresh_business_analytics()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY business_analytics;
  RAISE NOTICE 'Business analytics refreshed at %', now();
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Error refreshing business analytics: %', SQLERRM;
    RAISE;
END;
$$;

-- Function to refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_all_materialized_views()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM refresh_community_stats();
  PERFORM refresh_business_analytics();
  
  -- Refresh existing materialized views if they exist
  IF EXISTS (SELECT 1 FROM pg_matviews WHERE matviewname = 'mv_event_engagement') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_event_engagement;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_matviews WHERE matviewname = 'mv_poll_option_counts') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_poll_option_counts;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_matviews WHERE matviewname = 'mv_poll_text_counts') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_poll_text_counts;
  END IF;
END;
$$;

-- Create a function to optimize queries by providing stats-aware query plans
CREATE OR REPLACE FUNCTION get_community_dashboard_data(p_user_id uuid)
RETURNS TABLE(
  community_id uuid,
  community_name text,
  member_count bigint,
  action_count bigint,
  user_role text,
  is_active boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cs.id,
    cs.name,
    cs.member_count,
    cs.action_count,
    stake.role::text,
    cs.is_active
  FROM community_stats cs
  INNER JOIN community_stakeholders stake ON cs.id = stake.community_id
  WHERE stake.user_id = p_user_id
  ORDER BY cs.last_updated DESC;
END;
$$;
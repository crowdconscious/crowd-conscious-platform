-- Fix remaining security warnings by adding search_path to functions

-- Update functions with proper search_path for security
CREATE OR REPLACE FUNCTION public.calculate_community_impact(p_community_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  impact_score integer := 0;
BEGIN
  SELECT 
    (COUNT(DISTINCT cs.user_id) * 10) + 
    (COUNT(DISTINCT a.id) * 20) + 
    (COALESCE(SUM(cn.current_funding), 0) / 100)::integer
  INTO impact_score
  FROM communities c
  LEFT JOIN community_stakeholders cs ON c.id = cs.community_id
  LEFT JOIN actions a ON c.id = a.community_id AND a.status = 'completed'
  LEFT JOIN community_needs cn ON c.id = cn.community_id
  WHERE c.id = p_community_id;
  
  RETURN COALESCE(impact_score, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_brand_verification_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles 
  SET is_conscious_verified = true 
  WHERE id = NEW.brand_id 
  AND user_type = 'brand'
  AND NOT is_conscious_verified;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_conscious_brands_for_map()
RETURNS TABLE (
  id uuid,
  brand_name text,
  brand_location geography(Point, 4326),
  brand_address text,
  certification_count bigint,
  communities text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.brand_name,
    u.brand_location,
    u.brand_address,
    COUNT(DISTINCT bc.id) as certification_count,
    ARRAY_AGG(DISTINCT c.name) as communities
  FROM profiles u
  INNER JOIN community_brand_certifications bc ON u.id = bc.brand_id
  INNER JOIN communities c ON bc.community_id = c.id
  WHERE u.user_type = 'brand' 
  AND u.is_conscious_verified = true
  AND u.brand_location IS NOT NULL
  GROUP BY u.id, u.brand_name, u.brand_location, u.brand_address;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_platform_commission(amount decimal)
RETURNS decimal
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN amount * 0.15;
END;
$$;
-- Fix the problematic get_conscious_brands_for_map function
DROP FUNCTION IF EXISTS get_conscious_brands_for_map();

-- Create corrected function to get conscious brands for map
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
    b.id,
    b.brand_name,
    b.address as brand_address,
    json_build_object(
      'type', 'Point',
      'coordinates', array[b.longitude, b.latitude]
    ) as brand_location,
    COUNT(DISTINCT bc.certification_id)::bigint as certification_count,
    COALESCE(array_agg(DISTINCT c.name) FILTER (WHERE c.name IS NOT NULL), '{}') as communities
  FROM brands b
  LEFT JOIN brand_certifications bc ON b.id = bc.brand_id
  LEFT JOIN certifications c ON bc.certification_id = c.id
  WHERE b.is_conscious_verified = true
    AND b.latitude IS NOT NULL
    AND b.longitude IS NOT NULL
  GROUP BY b.id, b.brand_name, b.address, b.latitude, b.longitude;
END;
$$;
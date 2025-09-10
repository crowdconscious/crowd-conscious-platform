-- Drop existing function and recreate it
DROP FUNCTION IF EXISTS get_conscious_brands_for_map();

-- Create function to get conscious brands for map display
CREATE OR REPLACE FUNCTION get_conscious_brands_for_map()
RETURNS TABLE (
  id uuid,
  brand_name text,
  brand_address text,
  brand_location json,
  latitude float,
  longitude float,
  certification_count bigint,
  communities text[]
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    bl.id,
    bl.name as brand_name,
    bl.address as brand_address,
    CASE 
      WHEN bl.latitude IS NOT NULL AND bl.longitude IS NOT NULL 
      THEN json_build_object('type', 'Point', 'coordinates', array[bl.longitude, bl.latitude])
      ELSE NULL
    END as brand_location,
    bl.latitude::float as latitude,
    bl.longitude::float as longitude,
    COUNT(DISTINCT bc.id) as certification_count,
    ARRAY_AGG(DISTINCT c.name) FILTER (WHERE c.name IS NOT NULL) as communities
  FROM public.business_locations bl
  LEFT JOIN public.business_certifications bc ON bl.id = bc.business_id
  LEFT JOIN public.certifications c ON bc.certification_id = c.id
  WHERE bl.status = 'approved' 
    AND bl.latitude IS NOT NULL
    AND bl.longitude IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.business_certifications bc2 
      WHERE bc2.business_id = bl.id
    )
  GROUP BY bl.id, bl.name, bl.address, bl.latitude, bl.longitude;
END;
$$;
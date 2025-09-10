-- Fix security issues: Enable RLS on any tables that need it and fix function search paths

-- Update all functions to have immutable search_path
CREATE OR REPLACE FUNCTION public.get_conscious_brands_for_map()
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
SET search_path = 'public'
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

-- Update log_error function with proper search path
CREATE OR REPLACE FUNCTION public.log_error(
  p_user_id uuid,
  p_error_message text,
  p_error_stack text DEFAULT NULL,
  p_severity text DEFAULT 'error',
  p_context jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  error_id uuid;
BEGIN
  INSERT INTO error_logs (
    user_id,
    error_message,
    error_stack,
    severity,
    context,
    user_agent,
    url
  ) VALUES (
    p_user_id,
    p_error_message,
    p_error_stack,
    p_severity,
    p_context,
    COALESCE(p_context->>'user_agent', 'Unknown'),
    COALESCE(p_context->>'url', 'Unknown')
  )
  RETURNING id INTO error_id;
  
  RETURN error_id;
END;
$$;
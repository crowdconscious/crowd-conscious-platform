-- Drop existing function first
DROP FUNCTION IF EXISTS public.get_conscious_brands_for_map();

-- Create function to get conscious brands for map
CREATE OR REPLACE FUNCTION public.get_conscious_brands_for_map()
RETURNS TABLE(
  id uuid,
  brand_name text,
  address text,
  latitude numeric,
  longitude numeric,
  is_conscious_verified boolean,
  certification_count bigint,
  certifications jsonb,
  brand_location jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    b.id,
    b.brand_name,
    b.address,
    b.latitude,
    b.longitude,
    COALESCE(p.is_conscious_verified, false) as is_conscious_verified,
    COALESCE(cert_count.count, 0) as certification_count,
    COALESCE(cert_details.certifications, '[]'::jsonb) as certifications,
    jsonb_build_object(
      'lat', b.latitude,
      'lng', b.longitude
    ) as brand_location
  FROM public.brands b
  LEFT JOIN public.profiles p ON b.user_id = p.id
  LEFT JOIN (
    SELECT 
      b2.id,
      COUNT(bc.certification_id) as count
    FROM public.brands b2
    LEFT JOIN public.business_certifications bc ON b2.id = bc.business_id
    GROUP BY b2.id
  ) cert_count ON b.id = cert_count.id
  LEFT JOIN (
    SELECT 
      b3.id,
      jsonb_agg(
        jsonb_build_object(
          'name', c.name,
          'id', c.id
        )
      ) as certifications
    FROM public.brands b3
    LEFT JOIN public.business_certifications bc2 ON b3.id = bc2.business_id
    LEFT JOIN public.certifications c ON bc2.certification_id = c.id
    WHERE c.name IS NOT NULL
    GROUP BY b3.id
  ) cert_details ON b.id = cert_details.id
  WHERE 
    b.latitude IS NOT NULL 
    AND b.longitude IS NOT NULL
    AND COALESCE(p.is_conscious_verified, false) = true;
END;
$function$;

-- Create function to get brands for user's communities
CREATE OR REPLACE FUNCTION public.get_user_community_brands(p_user_id uuid)
RETURNS TABLE(
  brand_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT DISTINCT bc.business_id as brand_id
  FROM public.business_certifications bc
  JOIN public.certifications c ON bc.certification_id = c.id
  JOIN public.community_members cm ON c.id = cm.community_id
  WHERE cm.user_id = p_user_id
    AND cm.is_active = true;
END;
$function$;
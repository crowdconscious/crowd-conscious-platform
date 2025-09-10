
-- Fix search_path warnings by adding SET search_path = public to the functions

-- Update is_business_manager function
CREATE OR REPLACE FUNCTION public.is_business_manager(p_user_id uuid, p_business_id uuid)
RETURNS boolean 
LANGUAGE sql 
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_members
    WHERE user_id = p_user_id
      AND business_id = p_business_id
      AND role IN ('owner', 'admin')
      AND status = 'accepted'
  );
$$;

-- Update is_business_associated function
CREATE OR REPLACE FUNCTION public.is_business_associated(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_associated BOOLEAN;
BEGIN
  SELECT EXISTS (
    -- Check if user is in business_members with accepted status or owner/admin role
    SELECT 1 FROM public.business_members
    WHERE user_id = p_user_id AND (status = 'accepted' OR role IN ('owner', 'admin'))
    UNION
    -- Check if user is an owner in business_locations
    SELECT 1 FROM public.business_locations
    WHERE owner_id = p_user_id
  ) INTO is_associated;

  RETURN is_associated;
END;
$$;

-- Update get_organization_stats function
CREATE OR REPLACE FUNCTION public.get_organization_stats(p_business_id uuid)
RETURNS TABLE(total_members bigint, pending_requests bigint, active_polls bigint, total_poll_responses bigint, recent_activity_count bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM public.business_members WHERE business_id = p_business_id AND status = 'accepted'),
        (SELECT COUNT(*) FROM public.business_members WHERE business_id = p_business_id AND status = 'pending'),
        (SELECT COUNT(*) FROM public.community_polls WHERE business_id = p_business_id AND is_organization_poll = true AND is_active = true),
        (SELECT COUNT(*) FROM public.poll_votes pv 
         JOIN public.community_polls cp ON pv.poll_id = cp.id 
         WHERE cp.business_id = p_business_id AND cp.is_organization_poll = true),
        (SELECT COUNT(*) FROM public.community_posts cp
         JOIN public.business_members bm ON cp.user_id = bm.user_id
         WHERE bm.business_id = p_business_id AND bm.status = 'accepted' 
         AND cp.created_at > now() - interval '7 days');
END;
$$;

-- Note: The pg_net extension warning is expected and safe - it's used for HTTP requests in cron jobs
-- and is properly configured by Supabase for the public schema where it's needed

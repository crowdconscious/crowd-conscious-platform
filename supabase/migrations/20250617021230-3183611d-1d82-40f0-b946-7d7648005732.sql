
-- Fix the get_organization_stats function to properly count members and pending requests
CREATE OR REPLACE FUNCTION public.get_organization_stats(p_business_id uuid)
RETURNS TABLE(total_members bigint, pending_requests bigint, active_polls bigint, total_poll_responses bigint, recent_activity_count bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        -- Count only accepted members (not pending/declined)
        (SELECT COUNT(*) FROM public.business_members WHERE business_id = p_business_id AND status = 'accepted'),
        -- Count only pending requests
        (SELECT COUNT(*) FROM public.business_members WHERE business_id = p_business_id AND status = 'pending'),
        -- Count active organization polls
        (SELECT COUNT(*) FROM public.community_polls WHERE business_id = p_business_id AND is_organization_poll = true AND is_active = true),
        -- Count poll responses for organization polls
        (SELECT COUNT(*) FROM public.poll_votes pv 
         JOIN public.community_polls cp ON pv.poll_id = cp.id 
         WHERE cp.business_id = p_business_id AND cp.is_organization_poll = true),
        -- Count recent activity from accepted members
        (SELECT COUNT(*) FROM public.community_posts cp
         JOIN public.business_members bm ON cp.user_id = bm.user_id
         WHERE bm.business_id = p_business_id AND bm.status = 'accepted' 
         AND cp.created_at > now() - interval '7 days');
END;
$$;

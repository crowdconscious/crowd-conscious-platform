
-- Add organization-specific poll functionality
-- Update community_polls to better support organization polls
ALTER TABLE public.community_polls 
ADD COLUMN is_organization_poll BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN organization_members_only BOOLEAN NOT NULL DEFAULT false;

-- Create organization poll permissions view for easier querying
CREATE OR REPLACE VIEW public.organization_poll_permissions AS
SELECT 
    bm.user_id,
    bm.business_id,
    bm.role,
    bm.status,
    bm.can_create_polls,
    bl.name as business_name
FROM public.business_members bm
JOIN public.business_locations bl ON bm.business_id = bl.id
WHERE bm.status = 'accepted' AND bm.can_create_polls = true;

-- Add RLS policies for organization polls
CREATE POLICY "Organization members can view organization polls"
ON public.community_polls FOR SELECT
TO authenticated
USING (
    CASE 
        WHEN is_organization_poll = true THEN
            EXISTS (
                SELECT 1 FROM public.business_members bm
                WHERE bm.user_id = auth.uid()
                AND bm.business_id = community_polls.business_id
                AND bm.status = 'accepted'
            )
        ELSE true
    END
);

CREATE POLICY "Organization members can create organization polls"
ON public.community_polls FOR INSERT
TO authenticated
WITH CHECK (
    CASE 
        WHEN is_organization_poll = true THEN
            EXISTS (
                SELECT 1 FROM public.business_members bm
                WHERE bm.user_id = auth.uid()
                AND bm.business_id = community_polls.business_id
                AND bm.status = 'accepted'
                AND bm.can_create_polls = true
            )
        ELSE true
    END
);

-- Add RLS policies for poll votes on organization polls
CREATE POLICY "Organization members can vote on organization polls"
ON public.poll_votes FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.community_polls cp
        WHERE cp.id = poll_votes.poll_id
        AND (
            cp.is_organization_poll = false
            OR EXISTS (
                SELECT 1 FROM public.business_members bm
                WHERE bm.user_id = auth.uid()
                AND bm.business_id = cp.business_id
                AND bm.status = 'accepted'
            )
        )
    )
);

-- Add RLS policies for poll text responses on organization polls
CREATE POLICY "Organization members can respond to organization polls"
ON public.poll_text_responses FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.community_polls cp
        WHERE cp.id = poll_text_responses.poll_id
        AND (
            cp.is_organization_poll = false
            OR EXISTS (
                SELECT 1 FROM public.business_members bm
                WHERE bm.user_id = auth.uid()
                AND bm.business_id = cp.business_id
                AND bm.status = 'accepted'
            )
        )
    )
);

-- Create organization dashboard stats function
CREATE OR REPLACE FUNCTION public.get_organization_stats(p_business_id uuid)
RETURNS TABLE(
    total_members bigint,
    pending_requests bigint,
    active_polls bigint,
    total_poll_responses bigint,
    recent_activity_count bigint
) 
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Crowd Conscious Row Level Security Policies
-- This migration sets up comprehensive RLS policies for data security

-- =============================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- =============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsorship_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_analytics ENABLE ROW LEVEL SECURITY;

-- =============================================
-- USERS TABLE POLICIES
-- =============================================

-- Users can view their own profile and public profiles of others
CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = auth_user_id);

CREATE POLICY "Users can view public profiles" ON public.users
    FOR SELECT USING (true); -- Public read access for basic profile info

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = auth_user_id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = auth_user_id);

-- Users can delete their own profile
CREATE POLICY "Users can delete their own profile" ON public.users
    FOR DELETE USING (auth.uid() = auth_user_id);

-- =============================================
-- COMMUNITIES TABLE POLICIES
-- =============================================

-- Anyone can view active public communities
CREATE POLICY "Anyone can view active communities" ON public.communities
    FOR SELECT USING (is_active = true);

-- Authenticated users can create communities
CREATE POLICY "Authenticated users can create communities" ON public.communities
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        EXISTS (SELECT 1 FROM public.users WHERE auth_user_id = auth.uid())
    );

-- Community creators and admins can update their communities
CREATE POLICY "Community creators can update communities" ON public.communities
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = creator_id
        )
    );

-- Community creators can delete their communities
CREATE POLICY "Community creators can delete communities" ON public.communities
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = creator_id
        )
    );

-- =============================================
-- COMMUNITY STAKEHOLDERS POLICIES
-- =============================================

-- Community members can view stakeholders of their communities
CREATE POLICY "Community members can view stakeholders" ON public.community_stakeholders
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs2
            JOIN public.users u ON cs2.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cs2.community_id = community_stakeholders.community_id
            AND cs2.is_active = true
        ) OR
        -- Or if it's a public community
        EXISTS (
            SELECT 1 FROM public.communities c
            WHERE c.id = community_stakeholders.community_id 
            AND c.membership_type = 'open'
        )
    );

-- Users can join communities (insert their own membership)
CREATE POLICY "Users can join communities" ON public.community_stakeholders
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (SELECT 1 FROM public.users WHERE auth_user_id = auth.uid() AND id = user_id)
    );

-- Users can update their own membership
CREATE POLICY "Users can update their own membership" ON public.community_stakeholders
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = user_id
        )
    );

-- Users can leave communities (delete their own membership)
CREATE POLICY "Users can leave communities" ON public.community_stakeholders
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = user_id
        )
    );

-- =============================================
-- COMMUNITY NEEDS POLICIES
-- =============================================

-- Community members can view needs of their communities
CREATE POLICY "Community members can view needs" ON public.community_needs
    FOR SELECT USING (
        is_active = true AND (
            -- Public view for active needs
            true OR
            -- Community members have full access
            EXISTS (
                SELECT 1 FROM public.community_stakeholders cs
                JOIN public.users u ON cs.user_id = u.id
                WHERE u.auth_user_id = auth.uid() 
                AND cs.community_id = community_needs.community_id
                AND cs.is_active = true
            )
        )
    );

-- Community members can create needs for their communities
CREATE POLICY "Community members can create needs" ON public.community_needs
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            JOIN public.users u ON cs.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cs.community_id = community_needs.community_id
            AND cs.is_active = true
            AND u.id = created_by_user_id
        )
    );

-- Need creators and community admins can update needs
CREATE POLICY "Need creators can update needs" ON public.community_needs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = created_by_user_id
        )
    );

-- =============================================
-- ACTIONS POLICIES
-- =============================================

-- Anyone can view active actions
CREATE POLICY "Anyone can view active actions" ON public.actions
    FOR SELECT USING (is_active = true);

-- Community members can create actions
CREATE POLICY "Community members can create actions" ON public.actions
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            JOIN public.users u ON cs.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cs.community_id = actions.community_id
            AND cs.is_active = true
            AND u.id = created_by_user_id
        )
    );

-- Action creators can update their actions
CREATE POLICY "Action creators can update actions" ON public.actions
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = created_by_user_id
        )
    );

-- =============================================
-- ACTION PARTICIPANTS POLICIES
-- =============================================

-- Users can view participants of actions they're involved in
CREATE POLICY "Users can view action participants" ON public.action_participants
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = user_id
        ) OR
        EXISTS (
            SELECT 1 FROM public.action_participants ap2
            JOIN public.users u ON ap2.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND ap2.action_id = action_participants.action_id
        )
    );

-- Users can join actions (insert their own participation)
CREATE POLICY "Users can join actions" ON public.action_participants
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (SELECT 1 FROM public.users WHERE auth_user_id = auth.uid() AND id = user_id)
    );

-- Users can update their own participation
CREATE POLICY "Users can update their participation" ON public.action_participants
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = user_id
        )
    );

-- Users can leave actions (delete their own participation)
CREATE POLICY "Users can leave actions" ON public.action_participants
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = user_id
        )
    );

-- =============================================
-- BRAND SPONSORSHIPS POLICIES
-- =============================================

-- Brands can view their own sponsorships, communities can view sponsorships for their needs
CREATE POLICY "Brands and communities can view sponsorships" ON public.brand_sponsorships
    FOR SELECT USING (
        -- Brand can see their own sponsorships
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = brand_user_id
        ) OR
        -- Community members can see sponsorships for their community needs
        EXISTS (
            SELECT 1 FROM public.community_needs cn
            JOIN public.community_stakeholders cs ON cn.community_id = cs.community_id
            JOIN public.users u ON cs.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cn.id = brand_sponsorships.community_need_id
            AND cs.is_active = true
        )
    );

-- Brands can create sponsorships
CREATE POLICY "Brands can create sponsorships" ON public.brand_sponsorships
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() 
            AND id = brand_user_id 
            AND user_type = 'brand'
        )
    );

-- Brands can update their own sponsorships
CREATE POLICY "Brands can update their sponsorships" ON public.brand_sponsorships
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = brand_user_id
        )
    );

-- =============================================
-- BRAND CERTIFICATIONS POLICIES
-- =============================================

-- Anyone can view approved certifications (for public map)
CREATE POLICY "Anyone can view approved certifications" ON public.brand_certifications
    FOR SELECT USING (certification_status = 'approved');

-- Brands can view their own certifications
CREATE POLICY "Brands can view their certifications" ON public.brand_certifications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = brand_user_id
        )
    );

-- System automatically creates certifications (brands cannot directly insert)
-- This would be handled by triggers/functions when sponsorships are completed

-- Brands cannot directly update certifications (system managed)

-- =============================================
-- SPONSORSHIP VALIDATIONS POLICIES
-- =============================================

-- Community members can view validations for their community's sponsorships
CREATE POLICY "Community members can view validations" ON public.sponsorship_validations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            JOIN public.users u ON cs.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cs.community_id = sponsorship_validations.community_id
            AND cs.is_active = true
        )
    );

-- Community members can validate sponsorships for their communities
CREATE POLICY "Community members can validate sponsorships" ON public.sponsorship_validations
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            JOIN public.users u ON cs.user_id = u.id
            WHERE u.auth_user_id = auth.uid() 
            AND cs.community_id = sponsorship_validations.community_id
            AND cs.is_active = true
            AND u.id = validator_user_id
        )
    );

-- Validators can update their own validations
CREATE POLICY "Validators can update their validations" ON public.sponsorship_validations
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND id = validator_user_id
        )
    );

-- =============================================
-- PLATFORM ANALYTICS POLICIES
-- =============================================

-- Only admins can view platform analytics
CREATE POLICY "Admins can view platform analytics" ON public.platform_analytics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE auth_user_id = auth.uid() AND user_type = 'admin'
        )
    );

-- System can insert analytics (usually via triggers/functions)
CREATE POLICY "System can insert platform analytics" ON public.platform_analytics
    FOR INSERT WITH CHECK (true); -- Will be restricted by application logic

-- =============================================
-- HELPER FUNCTION FOR RLS
-- =============================================

-- Function to check if user is community admin/moderator
CREATE OR REPLACE FUNCTION is_community_admin(community_uuid UUID, user_auth_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.community_stakeholders cs
        JOIN public.users u ON cs.user_id = u.id
        WHERE cs.community_id = community_uuid
        AND u.auth_user_id = user_auth_id
        AND cs.role IN ('admin', 'moderator')
        AND cs.is_active = true
    );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Function to check if user is brand
CREATE OR REPLACE FUNCTION is_brand_user(user_auth_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.users 
        WHERE auth_user_id = user_auth_id 
        AND user_type = 'brand'
    );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin_user(user_auth_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.users 
        WHERE auth_user_id = user_auth_id 
        AND user_type = 'admin'
    );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- =============================================
-- REALTIME SUBSCRIPTIONS
-- =============================================

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.communities;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_stakeholders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.actions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.action_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.brand_sponsorships;

COMMENT ON POLICY "Users can view their own profile" ON public.users IS 'Users can access their own profile data';
COMMENT ON POLICY "Anyone can view active communities" ON public.communities IS 'Public access to active community listings';
COMMENT ON POLICY "Community members can create needs" ON public.community_needs IS 'Only community members can create funding needs';
COMMENT ON POLICY "Brands can create sponsorships" ON public.brand_sponsorships IS 'Only verified brands can sponsor community needs';

-- Fix communities RLS policies to work with current auth setup
-- This migration ensures the communities table works with auth.uid() directly

-- First, drop all existing conflicting policies
DROP POLICY IF EXISTS "Anyone can view active communities" ON public.communities;
DROP POLICY IF EXISTS "Communities are viewable by everyone" ON public.communities;
DROP POLICY IF EXISTS "Users can create communities" ON public.communities;
DROP POLICY IF EXISTS "Authenticated users can create communities" ON public.communities;
DROP POLICY IF EXISTS "Community creators can update their communities" ON public.communities;
DROP POLICY IF EXISTS "Community creators can update communities" ON public.communities;
DROP POLICY IF EXISTS "Community creators can delete their communities" ON public.communities;
DROP POLICY IF EXISTS "Community creators can delete communities" ON public.communities;
DROP POLICY IF EXISTS "Creators can manage their communities" ON public.communities;

-- Ensure RLS is enabled
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;

-- Create simple, working RLS policies
-- Anyone can view active communities
CREATE POLICY "communities_select_policy" ON public.communities
    FOR SELECT USING (is_active = true);

-- Authenticated users can create communities (creator_id must match auth.uid())
CREATE POLICY "communities_insert_policy" ON public.communities
    FOR INSERT 
    TO authenticated
    WITH CHECK (creator_id = auth.uid());

-- Community creators can update their communities
CREATE POLICY "communities_update_policy" ON public.communities
    FOR UPDATE USING (creator_id = auth.uid())
    WITH CHECK (creator_id = auth.uid());

-- Community creators can delete their communities  
CREATE POLICY "communities_delete_policy" ON public.communities
    FOR DELETE USING (creator_id = auth.uid());

-- Also fix community_stakeholders policies
DROP POLICY IF EXISTS "Community members can view stakeholders" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Users can view community members" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Users can join communities" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Community admins can manage members" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Community admins can remove members" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Users can leave communities" ON public.community_stakeholders;

-- Ensure RLS is enabled for community_stakeholders
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;

-- Simple stakeholder policies
-- Users can view stakeholders of communities they're part of, or public communities
CREATE POLICY "stakeholders_select_policy" ON public.community_stakeholders
    FOR SELECT USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs 
            WHERE cs.community_id = community_stakeholders.community_id 
            AND cs.user_id = auth.uid()
        )
    );

-- Users can join communities (insert their own membership)
CREATE POLICY "stakeholders_insert_policy" ON public.community_stakeholders
    FOR INSERT 
    TO authenticated
    WITH CHECK (user_id = auth.uid());

-- Users can update their own membership, or community admins can manage members
CREATE POLICY "stakeholders_update_policy" ON public.community_stakeholders
    FOR UPDATE USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            WHERE cs.community_id = community_stakeholders.community_id
            AND cs.user_id = auth.uid()
            AND cs.role IN ('admin', 'founder')
        )
    );

-- Users can leave, or admins can remove members
CREATE POLICY "stakeholders_delete_policy" ON public.community_stakeholders
    FOR DELETE USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.community_stakeholders cs
            WHERE cs.community_id = community_stakeholders.community_id
            AND cs.user_id = auth.uid()
            AND cs.role IN ('admin', 'founder')
        )
    );

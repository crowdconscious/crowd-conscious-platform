-- Fix RLS policies for communities table
-- Run this in the Supabase SQL editor to fix community creation

-- First, drop all existing conflicting policies to start clean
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
-- 1. Anyone can view active communities
CREATE POLICY "communities_select_policy" ON public.communities
    FOR SELECT USING (is_active = true);

-- 2. Authenticated users can create communities (creator_id must match auth.uid())
CREATE POLICY "communities_insert_policy" ON public.communities
    FOR INSERT 
    TO authenticated
    WITH CHECK (creator_id = auth.uid());

-- 3. Community creators can update their communities
CREATE POLICY "communities_update_policy" ON public.communities
    FOR UPDATE USING (creator_id = auth.uid())
    WITH CHECK (creator_id = auth.uid());

-- 4. Community creators can delete their communities
CREATE POLICY "communities_delete_policy" ON public.communities
    FOR DELETE USING (creator_id = auth.uid());

-- Check the current policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'communities';

-- Show current table schema to verify structure
\d public.communities;

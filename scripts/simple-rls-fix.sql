-- Simple RLS fix for communities table
-- This should work regardless of the current schema state

-- First, disable RLS temporarily to see if that's the issue
ALTER TABLE public.communities DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies to start fresh
DO $$ 
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE schemaname = 'public' AND tablename = 'communities'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(pol.policyname) || ' ON public.communities';
    END LOOP;
END $$;

-- Create the simplest possible policies that should work
-- 1. Allow anyone to read active communities
CREATE POLICY "allow_read_active_communities" ON public.communities
    FOR SELECT USING (is_active = true);

-- 2. Allow authenticated users to create communities
CREATE POLICY "allow_authenticated_users_create" ON public.communities
    FOR INSERT TO authenticated WITH CHECK (true);

-- 3. Allow users to update their own communities
CREATE POLICY "allow_creator_update" ON public.communities
    FOR UPDATE USING (creator_id = auth.uid()) WITH CHECK (creator_id = auth.uid());

-- 4. Allow users to delete their own communities
CREATE POLICY "allow_creator_delete" ON public.communities
    FOR DELETE USING (creator_id = auth.uid());

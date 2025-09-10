
-- Fix RLS policies for business_members to allow proper member management

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can request to join businesses" ON public.business_members;
DROP POLICY IF EXISTS "Users and managers can view memberships" ON public.business_members;
DROP POLICY IF EXISTS "Managers can update members" ON public.business_members;
DROP POLICY IF EXISTS "Users and managers can remove members" ON public.business_members;

-- Create improved policies that work correctly

-- Policy for INSERT: Allow authenticated users to create membership requests for themselves
CREATE POLICY "Users can request membership"
  ON public.business_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy for SELECT: Allow users to see their own memberships and business managers to see all members
CREATE POLICY "View memberships policy"
  ON public.business_members FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM public.business_locations bl
      WHERE bl.id = business_id AND bl.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = business_members.business_id 
      AND bm.user_id = auth.uid() 
      AND bm.role IN ('owner', 'admin') 
      AND bm.status = 'accepted'
    )
  );

-- Policy for UPDATE: Allow business owners and admins to update member information
CREATE POLICY "Business managers can update members"
  ON public.business_members FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.business_locations bl
      WHERE bl.id = business_id AND bl.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = business_members.business_id 
      AND bm.user_id = auth.uid() 
      AND bm.role IN ('owner', 'admin') 
      AND bm.status = 'accepted'
    )
  );

-- Policy for DELETE: Allow users to leave and managers to remove members
CREATE POLICY "Manage member removal"
  ON public.business_members FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.business_locations bl
      WHERE bl.id = business_id AND bl.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = business_members.business_id 
      AND bm.user_id = auth.uid() 
      AND bm.role IN ('owner', 'admin') 
      AND bm.status = 'accepted'
    )
  );

-- Update the is_business_manager function to be more reliable
CREATE OR REPLACE FUNCTION public.is_business_manager(p_user_id uuid, p_business_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    -- Check if user is the business owner
    SELECT 1 FROM public.business_locations 
    WHERE id = p_business_id AND owner_id = p_user_id
    UNION
    -- Check if user is an accepted admin/owner in business_members
    SELECT 1 FROM public.business_members
    WHERE user_id = p_user_id
      AND business_id = p_business_id
      AND role IN ('owner', 'admin')
      AND status = 'accepted'
  );
$$;

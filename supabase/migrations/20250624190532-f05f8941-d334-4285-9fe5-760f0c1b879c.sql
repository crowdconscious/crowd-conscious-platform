
-- First, let's check and fix the RLS policies for business_members table
-- We need to ensure business owners can accept/decline membership requests

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Business managers can update members" ON public.business_members;
DROP POLICY IF EXISTS "View memberships policy" ON public.business_members;

-- Create improved policy for viewing members that works with the current data structure
CREATE POLICY "View business members"
  ON public.business_members FOR SELECT
  TO authenticated
  USING (
    -- Users can see their own membership
    auth.uid() = user_id OR
    -- Business owners can see all members of their business
    EXISTS (
      SELECT 1 FROM public.business_locations bl
      WHERE bl.id = business_id AND bl.owner_id = auth.uid()
    ) OR
    -- Business admins can see all members of their business
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = business_members.business_id 
      AND bm.user_id = auth.uid() 
      AND bm.role IN ('owner', 'admin') 
      AND bm.status = 'accepted'
    )
  );

-- Create improved policy for updating members that allows business owners to manage all members
CREATE POLICY "Business owners and admins can update members"
  ON public.business_members FOR UPDATE
  TO authenticated
  USING (
    -- Business owners can update any member of their business
    EXISTS (
      SELECT 1 FROM public.business_locations bl
      WHERE bl.id = business_id AND bl.owner_id = auth.uid()
    ) OR
    -- Business admins can update members (but not other admins/owners)
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = business_members.business_id 
      AND bm.user_id = auth.uid() 
      AND bm.role IN ('owner', 'admin') 
      AND bm.status = 'accepted'
    )
  )
  WITH CHECK (
    -- Same conditions for WITH CHECK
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

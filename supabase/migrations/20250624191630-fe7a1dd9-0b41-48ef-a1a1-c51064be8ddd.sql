
-- Drop the problematic policies that cause infinite recursion
DROP POLICY IF EXISTS "View business members" ON public.business_members;
DROP POLICY IF EXISTS "Business owners and admins can update members" ON public.business_members;

-- Create a security definer function to check business ownership/admin status
-- This prevents infinite recursion by using SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.is_business_owner_or_admin(p_user_id uuid, p_business_id uuid)
RETURNS boolean 
LANGUAGE sql 
STABLE 
SECURITY DEFINER 
SET search_path = public
AS $$
  SELECT EXISTS (
    -- Check if user is the business owner
    SELECT 1 FROM public.business_locations 
    WHERE id = p_business_id AND owner_id = p_user_id
  ) OR EXISTS (
    -- Check if user is an accepted admin/owner in business_members
    SELECT 1 FROM public.business_members
    WHERE user_id = p_user_id
      AND business_id = p_business_id
      AND role IN ('owner', 'admin')
      AND status = 'accepted'
  );
$$;

-- Create improved policies using the security definer function
CREATE POLICY "View business members"
  ON public.business_members FOR SELECT
  TO authenticated
  USING (
    -- Users can see their own membership
    auth.uid() = user_id OR
    -- Business owners/admins can see all members of their business
    public.is_business_owner_or_admin(auth.uid(), business_id)
  );

CREATE POLICY "Business owners and admins can update members"
  ON public.business_members FOR UPDATE
  TO authenticated
  USING (
    public.is_business_owner_or_admin(auth.uid(), business_id)
  )
  WITH CHECK (
    public.is_business_owner_or_admin(auth.uid(), business_id)
  );

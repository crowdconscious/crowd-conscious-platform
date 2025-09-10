
-- This function will help check if a user is an admin or owner of a business,
-- which we'll use in our RLS policies to avoid making a mistake.
CREATE OR REPLACE FUNCTION public.is_business_manager(p_user_id uuid, p_business_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_members
    WHERE user_id = p_user_id
      AND business_id = p_business_id
      AND role IN ('owner', 'admin')
      AND status = 'accepted'
  );
$$;

-- We'll drop existing policies to start fresh, just in case.
DROP POLICY IF EXISTS "Users can request to join businesses" ON public.business_members;
DROP POLICY IF EXISTS "Users and managers can view memberships" ON public.business_members;
DROP POLICY IF EXISTS "Managers can update members" ON public.business_members;
DROP POLICY IF EXISTS "Users and managers can remove members" ON public.business_members;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.business_members;
DROP POLICY IF EXISTS "Allow all for managers" ON public.business_members;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.business_members;

-- Ensure RLS is enabled on the table
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;

-- Policy for INSERT: Allows any authenticated user to create a membership request for themselves.
-- This is the one that will fix your current error.
CREATE POLICY "Users can request to join businesses"
  ON public.business_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy for SELECT: Allows users to see their own membership,
-- and allows business managers to see all members of their business.
CREATE POLICY "Users and managers can view memberships"
  ON public.business_members FOR SELECT
  USING (auth.uid() = user_id OR public.is_business_manager(auth.uid(), business_id));

-- Policy for UPDATE: Allows business managers to update member information.
CREATE POLICY "Managers can update members"
  ON public.business_members FOR UPDATE
  USING (public.is_business_manager(auth.uid(), business_id));

-- Policy for DELETE: Allows users to leave a business (delete their own membership)
-- and allows managers to remove other members.
CREATE POLICY "Users and managers can remove members"
  ON public.business_members FOR DELETE
  USING (auth.uid() = user_id OR public.is_business_manager(auth.uid(), business_id));

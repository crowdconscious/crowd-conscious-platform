-- Security hardening migration: tighten RLS while preserving necessary read access

-- Ensure RLS is enabled (idempotent)
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;

-- 1) business_locations: remove overly permissive policies
DROP POLICY IF EXISTS "Simple delete for business locations" ON public.business_locations;
DROP POLICY IF EXISTS "Simple insert for business locations" ON public.business_locations;
DROP POLICY IF EXISTS "Simple update for business locations" ON public.business_locations;
DROP POLICY IF EXISTS "Simple view for business locations" ON public.business_locations;

-- Create minimal, principle-of-least-privilege policies
CREATE POLICY "Public can view approved businesses"
ON public.business_locations
FOR SELECT
USING (status = 'approved');

CREATE POLICY "Owners and admins can view their businesses"
ON public.business_locations
FOR SELECT
USING (owner_id = auth.uid() OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners can create businesses"
ON public.business_locations
FOR INSERT
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners and admins can update businesses"
ON public.business_locations
FOR UPDATE
USING (owner_id = auth.uid() OR has_role(auth.uid(), 'admin'))
WITH CHECK (owner_id = auth.uid() OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners and admins can delete businesses"
ON public.business_locations
FOR DELETE
USING (owner_id = auth.uid() OR has_role(auth.uid(), 'admin'));

-- 2) business_certifications: remove permissive ALL policy and allow read-only public access
DROP POLICY IF EXISTS "Simple access for business certifications" ON public.business_certifications;

-- Keep existing admin and owner manage policies; add read-only for everyone
CREATE POLICY "Anyone can view business certifications"
ON public.business_certifications
FOR SELECT
USING (true);

-- 3) business_members: restrict broad read access to admins or related users
DROP POLICY IF EXISTS "Allow authenticated users to read business members" ON public.business_members;

-- Ensure admins can view all memberships for moderation
CREATE POLICY "Admins can view all business members"
ON public.business_members
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

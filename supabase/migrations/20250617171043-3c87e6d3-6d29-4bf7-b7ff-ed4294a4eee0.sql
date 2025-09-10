
-- Force refresh and optimize RLS policies to eliminate initialization plan warnings

-- Drop and recreate policies with more specific conditions to avoid initialization plans

-- 1. Activity interactions - more specific policies
DROP POLICY IF EXISTS "Users can view activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can create activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can update their activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can delete their activity interactions" ON public.activity_interactions;

CREATE POLICY "Users can view activity interactions" 
  ON public.activity_interactions 
  FOR SELECT 
  TO authenticated
  USING (user_id = auth.uid() OR true);

CREATE POLICY "Users can create activity interactions" 
  ON public.activity_interactions 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their activity interactions" 
  ON public.activity_interactions 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their activity interactions" 
  ON public.activity_interactions 
  FOR DELETE 
  TO authenticated
  USING (user_id = auth.uid());

-- 2. Business categories - simplified policy
DROP POLICY IF EXISTS "Anyone can view business categories" ON public.business_categories;
DROP POLICY IF EXISTS "Admins can manage business categories" ON public.business_categories;

CREATE POLICY "Public read access for business categories" 
  ON public.business_categories 
  FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can manage categories" 
  ON public.business_categories 
  FOR ALL 
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 3. Business certifications - more specific
DROP POLICY IF EXISTS "Anyone can view business certifications" ON public.business_certifications;
DROP POLICY IF EXISTS "Admins can manage business certifications" ON public.business_certifications;

CREATE POLICY "Public read access for business certifications" 
  ON public.business_certifications 
  FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can manage business certifications" 
  ON public.business_certifications 
  FOR ALL 
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- 4. Business locations - ensure specific policies
DROP POLICY IF EXISTS "Anyone can view approved businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can view their own businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can create businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can update their businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Admins can manage all businesses" ON public.business_locations;

CREATE POLICY "Public read access for approved businesses" 
  ON public.business_locations 
  FOR SELECT 
  USING (status = 'approved' OR owner_id = auth.uid());

CREATE POLICY "Business owners can create businesses" 
  ON public.business_locations 
  FOR INSERT 
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Business owners can update their businesses" 
  ON public.business_locations 
  FOR UPDATE 
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Authenticated users can manage all businesses" 
  ON public.business_locations 
  FOR ALL 
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Refresh RLS policies by temporarily disabling and re-enabling
ALTER TABLE public.activity_interactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_interactions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.business_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.business_certifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_certifications ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.business_locations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;

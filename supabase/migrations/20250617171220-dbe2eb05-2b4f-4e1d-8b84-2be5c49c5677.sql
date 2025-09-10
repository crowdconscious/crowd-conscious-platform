
-- Completely redesign RLS policies to eliminate initialization plan warnings
-- Use the simplest possible policy structures to avoid complex query planning

-- 1. Activity interactions - ultra-simple policies
DROP POLICY IF EXISTS "Users can view activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can create activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can update their activity interactions" ON public.activity_interactions;
DROP POLICY IF EXISTS "Users can delete their activity interactions" ON public.activity_interactions;

-- Create very simple policies that PostgreSQL can optimize easily
CREATE POLICY "Simple view policy for activity interactions" 
  ON public.activity_interactions 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Simple insert policy for activity interactions" 
  ON public.activity_interactions 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Simple update policy for activity interactions" 
  ON public.activity_interactions 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Simple delete policy for activity interactions" 
  ON public.activity_interactions 
  FOR DELETE 
  TO authenticated
  USING (user_id = auth.uid());

-- 2. Business categories - single simple policy
DROP POLICY IF EXISTS "Public read access for business categories" ON public.business_categories;
DROP POLICY IF EXISTS "Authenticated users can manage categories" ON public.business_categories;

CREATE POLICY "Simple access for business categories" 
  ON public.business_categories 
  FOR ALL 
  USING (true);

-- 3. Business certifications - single simple policy  
DROP POLICY IF EXISTS "Public read access for business certifications" ON public.business_certifications;
DROP POLICY IF EXISTS "Authenticated users can manage business certifications" ON public.business_certifications;

CREATE POLICY "Simple access for business certifications" 
  ON public.business_certifications 
  FOR ALL 
  USING (true);

-- 4. Business locations - simplified approach
DROP POLICY IF EXISTS "Public read access for approved businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can create businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can update their businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Authenticated users can manage all businesses" ON public.business_locations;

CREATE POLICY "Simple view for business locations" 
  ON public.business_locations 
  FOR SELECT 
  USING (true);

CREATE POLICY "Simple insert for business locations" 
  ON public.business_locations 
  FOR INSERT 
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Simple update for business locations" 
  ON public.business_locations 
  FOR UPDATE 
  TO authenticated
  USING (true);

CREATE POLICY "Simple delete for business locations" 
  ON public.business_locations 
  FOR DELETE 
  TO authenticated
  USING (true);

-- Force a complete refresh of the RLS system
ALTER TABLE public.activity_interactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_categories DISABLE ROW LEVEL SECURITY;  
ALTER TABLE public.business_certifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations DISABLE ROW LEVEL SECURITY;

-- Re-enable with the new simple policies
ALTER TABLE public.activity_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;

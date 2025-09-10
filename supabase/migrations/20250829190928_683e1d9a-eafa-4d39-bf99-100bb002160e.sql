-- Fix the remaining RLS issue on spatial_ref_sys table
ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;

-- Create a basic read policy for spatial_ref_sys (this is a standard PostGIS table)
DROP POLICY IF EXISTS "Allow read access to spatial_ref_sys" ON public.spatial_ref_sys;
CREATE POLICY "Allow read access to spatial_ref_sys" ON public.spatial_ref_sys
    FOR SELECT USING (true);
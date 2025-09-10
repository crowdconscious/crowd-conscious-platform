-- Enable RLS on spatial_ref_sys table
ALTER TABLE spatial_ref_sys ENABLE ROW LEVEL SECURITY;

-- Create a basic read policy for spatial_ref_sys
CREATE POLICY "Allow read access to spatial_ref_sys" ON spatial_ref_sys
FOR SELECT USING (true);
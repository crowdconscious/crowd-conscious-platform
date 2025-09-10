-- Check existing tables and enable RLS where needed
-- This should resolve the remaining RLS security warning

-- Enable RLS on any remaining tables that might not have it
DO $$
DECLARE
    table_record RECORD;
BEGIN
    FOR table_record IN
        SELECT schemaname, tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'pg_%' 
        AND tablename NOT LIKE 'information_schema%'
    LOOP
        BEGIN
            EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY;', 
                         table_record.schemaname, table_record.tablename);
        EXCEPTION
            WHEN others THEN
                -- Table already has RLS enabled or other issue, continue
                NULL;
        END;
    END LOOP;
END $$;

-- Add basic policies for any tables that might be missing them
-- This ensures all tables are properly secured

-- For spatial_ref_sys table (from PostGIS)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'spatial_ref_sys' AND table_schema = 'public') THEN
        ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;
        
        -- Create a basic read-only policy for spatial_ref_sys
        DROP POLICY IF EXISTS "Allow read access to spatial_ref_sys" ON public.spatial_ref_sys;
        CREATE POLICY "Allow read access to spatial_ref_sys" ON public.spatial_ref_sys
            FOR SELECT USING (true);
    END IF;
EXCEPTION
    WHEN others THEN
        -- Ignore errors if table doesn't exist or policy creation fails
        NULL;
END $$;

-- For geometry_columns table (from PostGIS)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'geometry_columns' AND table_schema = 'public') THEN
        ALTER TABLE public.geometry_columns ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Allow read access to geometry_columns" ON public.geometry_columns;
        CREATE POLICY "Allow read access to geometry_columns" ON public.geometry_columns
            FOR SELECT USING (true);
    END IF;
EXCEPTION
    WHEN others THEN
        NULL;
END $$;

-- For geography_columns table (from PostGIS)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'geography_columns' AND table_schema = 'public') THEN
        ALTER TABLE public.geography_columns ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Allow read access to geography_columns" ON public.geography_columns;
        CREATE POLICY "Allow read access to geography_columns" ON public.geography_columns
            FOR SELECT USING (true);
    END IF;
EXCEPTION
    WHEN others THEN
        NULL;
END $$;
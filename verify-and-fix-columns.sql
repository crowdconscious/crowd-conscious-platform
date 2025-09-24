-- Direct verification and fix for missing columns
-- Run this to see exactly what columns exist and add the missing ones

-- 1. Check what columns currently exist in communities table
SELECT 
    'Current Columns' as check_type,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities'
ORDER BY ordinal_position;

-- 2. Add missing columns with explicit approach
DO $$ 
BEGIN
    -- Add website_url if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'communities' 
        AND column_name = 'website_url'
    ) THEN
        EXECUTE 'ALTER TABLE public.communities ADD COLUMN website_url TEXT';
        RAISE NOTICE 'Added website_url column';
    ELSE
        RAISE NOTICE 'website_url column already exists';
    END IF;

    -- Add location_address if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'communities' 
        AND column_name = 'location_address'
    ) THEN
        EXECUTE 'ALTER TABLE public.communities ADD COLUMN location_address TEXT';
        RAISE NOTICE 'Added location_address column';
    ELSE
        RAISE NOTICE 'location_address column already exists';
    END IF;
END $$;

-- 3. Verify columns were added
SELECT 
    'After Fix Check' as check_type,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities'
AND column_name IN ('website_url', 'location_address', 'logo_url')
ORDER BY column_name;

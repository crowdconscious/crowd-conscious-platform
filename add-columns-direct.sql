-- Direct column addition - run each line separately if needed

-- Add website_url column
ALTER TABLE public.communities ADD COLUMN website_url TEXT;

-- Add location_address column  
ALTER TABLE public.communities ADD COLUMN location_address TEXT;

-- Verify columns were added
SELECT 'VERIFICATION' as status, column_name 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities' 
AND column_name IN ('website_url', 'location_address');

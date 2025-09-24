-- FINAL FIX - Just the essentials that are missing

-- 1. Drop the problematic function completely and recreate it
DROP FUNCTION IF EXISTS public.update_community_logo CASCADE;

-- 2. Add missing columns (ignore if they exist)
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE public.communities ADD COLUMN website_url TEXT;
    EXCEPTION WHEN duplicate_column THEN
        -- Column already exists, ignore
    END;
    
    BEGIN
        ALTER TABLE public.communities ADD COLUMN location_address TEXT;
    EXCEPTION WHEN duplicate_column THEN
        -- Column already exists, ignore
    END;
END $$;

-- 3. Create the function with a simple signature
CREATE OR REPLACE FUNCTION public.update_community_logo(
    p_community_id UUID,
    p_logo_url TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result JSON;
BEGIN
    UPDATE public.communities 
    SET logo_url = p_logo_url
    WHERE id = p_community_id;
    
    IF FOUND THEN
        SELECT json_build_object('success', true, 'community_id', p_community_id)
        INTO result;
    ELSE
        SELECT json_build_object('success', false, 'error', 'Community not found')
        INTO result;
    END IF;
    
    RETURN result;
END;
$$;

-- 4. Test that the columns exist
SELECT 'VERIFICATION' as status, 
       CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='communities' AND column_name='website_url') 
            THEN '✅ website_url exists' 
            ELSE '❌ website_url missing' END as website_check,
       CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='communities' AND column_name='location_address') 
            THEN '✅ location_address exists' 
            ELSE '❌ location_address missing' END as location_check;

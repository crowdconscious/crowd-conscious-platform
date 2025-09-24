-- DIAGNOSTIC CHECK - Run this to see exactly what's wrong
-- Copy and paste results to help debug

-- 1. Check if columns exist
SELECT 
    'Column Check' as test_type,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'communities' 
AND column_name IN ('id', 'name', 'description', 'logo_url', 'website_url', 'location_address', 'creator_id')
ORDER BY column_name;

-- 2. Check if your community exists
SELECT 
    'Community Check' as test_type,
    id,
    name,
    creator_id,
    'Community found' as status
FROM communities 
WHERE creator_id = auth.uid()
LIMIT 3;

-- 3. Check your user ID
SELECT 
    'User Check' as test_type,
    auth.uid() as your_user_id,
    'This is your user ID' as status;

-- 4. Simple update test (this should work if everything is OK)
UPDATE communities 
SET description = description || ' [test]'
WHERE creator_id = auth.uid()
RETURNING id, name, 'Update worked' as test_result;

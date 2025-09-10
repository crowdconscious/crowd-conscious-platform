-- Fix infinite recursion in platform_admins policies by checking if table exists first
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'platform_admins') THEN
        -- Drop the problematic policy if it exists
        DROP POLICY IF EXISTS "Only platform admins can manage admins" ON public.platform_admins;
        
        -- Create a proper RLS policy that doesn't cause recursion
        CREATE POLICY "Platform admins self-manage" ON public.platform_admins
          FOR ALL USING (user_id = auth.uid()) 
          WITH CHECK (user_id = auth.uid());
          
    END IF;
END
$$;
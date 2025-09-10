
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useAdminUsers = () => {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      console.log('Fetching users for admin panel...');
      
      // Step 1: Fetch all profiles and their roles, excluding soft-deleted users
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          *,
          user_roles!user_roles_user_id_fkey(role)
        `)
        .is('deleted_at', null); // Only get non-deleted users
      
      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      if (!profiles) {
        return [];
      }

      const userIds = profiles.map(p => p.id);

      // Step 2: Fetch all relevant business memberships
      const { data: businessMembers, error: businessMembersError } = await supabase
        .from('business_members')
        .select(`
          *,
          business_locations(id, name)
        `)
        .in('user_id', userIds);
      
      if (businessMembersError) {
        console.error('Error fetching business members:', businessMembersError);
        // Continue even if this fails, so we can display users
      }
      
      // Step 3: Combine profiles with their memberships
      const usersWithMemberships = profiles.map(profile => ({
        ...profile,
        business_members: businessMembers?.filter(m => m.user_id === profile.id) || [],
      }));

      console.log('Users fetched:', usersWithMemberships.length || 0);
      return usersWithMemberships;
    },
  });
};

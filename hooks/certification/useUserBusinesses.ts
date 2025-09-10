
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { BusinessLocation } from '@/types/certificationApplication';

export const useUserBusinesses = () => {
  const { user } = useAuth();

  return useQuery<BusinessLocation[]>({
    queryKey: ['user-businesses', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      console.log('Fetching businesses for user:', user.id);
      
      // Check for businesses where the user is the owner or has business profile
      const { data: businesses, error: businessError } = await supabase
        .from('business_locations')
        .select('id, name, owner_id, status')
        .eq('owner_id', user.id);

      if (businessError) {
        console.error('Error fetching user businesses:', businessError);
        throw businessError;
      }

      console.log('Found businesses:', businesses);

      // Always include a profile-based option if user has business profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('business_name, user_type')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return businesses || [];
      }

      const businessList = businesses || [];

      // Add profile-based option if user has business profile
      if (profile?.business_name) {
        console.log('User has business profile, adding profile-based option');
        businessList.unshift({
          id: `profile-${user.id}`, // Virtual ID for profile-based business
          name: `${profile.business_name} (Business Profile)`,
          owner_id: user.id,
          status: 'approved' as const
        });
      }

      return businessList;
    },
    enabled: !!user,
  });
};

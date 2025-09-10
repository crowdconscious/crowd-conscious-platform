
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useBusinessMembers = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['business-members', user?.id],
    queryFn: async () => {
      if (!user) return null;

      // Get business where user is a member or owner
      const { data: memberData } = await supabase
        .from('business_members')
        .select(`
          id,
          role,
          status,
          business_locations (
            id,
            name,
            description,
            owner_id
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'accepted')
        .single();

      if (memberData?.business_locations) {
        return {
          business: memberData.business_locations,
          membership: {
            role: memberData.role,
            status: memberData.status
          }
        };
      }

      // Check if user owns a business directly
      const { data: ownedBusiness } = await supabase
        .from('business_locations')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      if (ownedBusiness) {
        return {
          business: ownedBusiness,
          membership: {
            role: 'owner',
            status: 'accepted'
          }
        };
      }

      return null;
    },
    enabled: !!user,
  });
};

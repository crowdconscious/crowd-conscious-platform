
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useBrandMembers = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['brand-members', user?.id],
    queryFn: async () => {
      if (!user) return null;

      // Get brand where user is a member or owner
      const { data: memberData } = await supabase
        .from('brand_members')
        .select(`
          id,
          role,
          status,
          brand_locations (
            id,
            name,
            description,
            owner_id
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'accepted')
        .single();

      if (memberData?.brand_locations) {
        return {
          brand: memberData.brand_locations,
          membership: {
            role: memberData.role,
            status: memberData.status
          }
        };
      }

      // Check if user owns a brand directly
      const { data: ownedBrand } = await supabase
        .from('brand_locations')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      if (ownedBrand) {
        return {
          brand: ownedBrand,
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

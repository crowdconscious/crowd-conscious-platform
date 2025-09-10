
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useOrganizationPermissions = () => {
  const { user } = useAuth();

  // Check if user can manage organizations (is owner/admin)
  const { data: canManageOrganization } = useQuery({
    queryKey: ['can-manage-organization', user?.id],
    queryFn: async () => {
      if (!user) return false;

      const { data: membership } = await supabase
        .from('business_members')
        .select('role, status')
        .eq('user_id', user.id)
        .in('role', ['owner', 'admin'])
        .eq('status', 'accepted')
        .maybeSingle();

      // Also check if user owns a business location directly
      const { data: ownedBusiness } = await supabase
        .from('business_locations')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      return !!(membership || ownedBusiness);
    },
    enabled: !!user,
  });

  return {
    canManageOrganization,
  };
};

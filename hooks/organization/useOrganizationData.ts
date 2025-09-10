
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useOrganizationData = () => {
  const { user } = useAuth();

  // Get user's organization (if they're an owner/admin)
  const { data: userOrganization, isLoading: isLoadingOrg } = useQuery({
    queryKey: ['user-organization', user?.id],
    queryFn: async () => {
      if (!user) return null;

      // First check if user has a brand location
      const { data: brandLocation, error: locationError } = await supabase
        .from('brand_locations')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (locationError) {
        console.error('Error fetching brand location:', locationError);
        return null;
      }

      if (!brandLocation) return null;

      // Get organization members - fetch members first, then profiles separately
      const { data: members, error: membersError } = await supabase
        .from('brand_members')
        .select('*')
        .eq('brand_id', brandLocation.id);

      if (membersError) {
        console.error('Error fetching members:', membersError);
        return {
          ...brandLocation,
          members: []
        };
      }

      // Get profiles for the members
      if (members && members.length > 0) {
        const userIds = members.map(member => member.user_id);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', userIds);

        if (profilesError) {
          console.error('Error fetching profiles:', profilesError);
        }

        // Combine members with their profiles
        const membersWithProfiles = members.map(member => ({
          ...member,
          profiles: profiles?.find(profile => profile.id === member.user_id) || null
        }));

        return {
          ...brandLocation,
          members: membersWithProfiles
        };
      }

      return {
        ...brandLocation,
        members: members || []
      };
    },
    enabled: !!user,
  });

  return {
    userOrganization,
    isLoadingOrg,
  };
};

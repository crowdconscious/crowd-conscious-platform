
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useOrganizationPendingRequests = (brandId: string) => {
  const { data: pendingRequests, refetch: refetchPendingRequests } = useQuery({
    queryKey: ['pending-requests', brandId],
    queryFn: async () => {
      console.log('Fetching pending requests for brand:', brandId);
      
      const { data: members, error: membersError } = await supabase
        .from('brand_members')
        .select('id, created_at, user_id, status')
        .eq('brand_id', brandId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (membersError) {
        console.error('Error fetching brand members:', membersError);
        throw membersError;
      }
      
      console.log('Found pending members:', members);
      
      if (!members || members.length === 0) return [];

      const userIds = members.map(member => member.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      console.log('Found profiles:', profiles);

      const result = members.map(member => ({
        ...member,
        profile: profiles?.find(profile => profile.id === member.user_id) || null
      }));
      
      console.log('Final pending requests result:', result);
      return result;
    },
    enabled: !!brandId,
    staleTime: 0,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });

  return {
    pendingRequests,
    refetchPendingRequests,
  };
};

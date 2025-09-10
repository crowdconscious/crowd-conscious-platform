
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useOrganizationPendingRequests = (businessId: string) => {
  const { data: pendingRequests, refetch: refetchPendingRequests } = useQuery({
    queryKey: ['pending-requests', businessId],
    queryFn: async () => {
      console.log('Fetching pending requests for business:', businessId);
      
      const { data: members, error: membersError } = await supabase
        .from('business_members')
        .select('id, created_at, user_id, status')
        .eq('business_id', businessId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (membersError) {
        console.error('Error fetching business members:', membersError);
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
    enabled: !!businessId,
    staleTime: 0,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });

  return {
    pendingRequests,
    refetchPendingRequests,
  };
};

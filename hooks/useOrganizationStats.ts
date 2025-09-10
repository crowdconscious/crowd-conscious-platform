
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface OrganizationStats {
  totalMembers: number;
  pendingRequests: number;
  activePolls: number;
  totalPollResponses: number;
  recentActivityCount: number;
}

export const useOrganizationStats = (businessId?: string) => {
  const { user } = useAuth();

  const { data: stats, isLoading, error, refetch } = useQuery({
    queryKey: ['organization-stats', businessId],
    queryFn: async (): Promise<OrganizationStats | null> => {
      if (!businessId || !user) return null;

      console.log('Fetching organization stats for business:', businessId);

      // First, let's check the raw business_members data to see what's actually in the database
      const { data: membersDebug, error: membersError } = await supabase
        .from('business_members')
        .select('id, status, role, user_id')
        .eq('business_id', businessId);

      console.log('Raw business_members data:', membersDebug);
      if (membersError) console.error('Error fetching members debug:', membersError);

      const { data, error } = await supabase
        .rpc('get_organization_stats', { p_business_id: businessId });

      if (error) {
        console.error('Error fetching organization stats:', error);
        throw error;
      }

      console.log('Raw organization stats data:', data);

      const result = data?.[0];
      const stats = {
        totalMembers: Number(result?.total_members || 0),
        pendingRequests: Number(result?.pending_requests || 0),
        activePolls: Number(result?.active_polls || 0),
        totalPollResponses: Number(result?.total_poll_responses || 0),
        recentActivityCount: Number(result?.recent_activity_count || 0),
      };

      console.log('Processed organization stats:', stats);
      return stats;
    },
    enabled: !!user && !!businessId,
    staleTime: 0, // Always fetch fresh data
    refetchOnWindowFocus: true, // Enable refetch on window focus for real-time feel
    refetchInterval: 30000, // Refetch every 30 seconds as backup
    retry: 2,
    gcTime: 5000, // Keep in cache for 5 seconds
  });

  return {
    stats,
    isLoading,
    error,
    refetch,
  };
};


import { useOrganizationStats } from '@/hooks/useOrganizationStats';
import { useBusinessMembers } from '@/hooks/useBusinessMembers';
import { useOrganizationPendingRequests } from '@/hooks/organization/useOrganizationPendingRequests';
import { useOrganizationPolls } from '@/hooks/organization/useOrganizationPolls';
import { useOrganizationMemberActions } from '@/hooks/organization/useOrganizationMemberActions';
import { useOrganizationRealtimeSubscription } from '@/hooks/organization/useOrganizationRealtimeSubscription';

export const useOrganizationDashboard = (businessId: string) => {
  const { stats, isLoading, refetch: refetchStats } = useOrganizationStats(businessId);
  const { data: businessData } = useBusinessMembers();
  const { pendingRequests, refetchPendingRequests } = useOrganizationPendingRequests(businessId);
  const { activePolls } = useOrganizationPolls(businessId);
  const { handleMemberAction } = useOrganizationMemberActions(businessId, refetchStats, refetchPendingRequests);

  // Set up real-time subscription
  useOrganizationRealtimeSubscription(businessId, refetchStats);

  return {
    stats,
    isLoading,
    pendingRequests,
    activePolls,
    handleMemberAction,
    businessData
  };
};

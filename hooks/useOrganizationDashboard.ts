
import { useOrganizationStats } from '@/hooks/useOrganizationStats';
import { useBrandMembers } from '@/hooks/useBrandMembers';
import { useOrganizationPendingRequests } from '@/hooks/organization/useOrganizationPendingRequests';
import { useOrganizationPolls } from '@/hooks/organization/useOrganizationPolls';
import { useOrganizationMemberActions } from '@/hooks/organization/useOrganizationMemberActions';
import { useOrganizationRealtimeSubscription } from '@/hooks/organization/useOrganizationRealtimeSubscription';

export const useOrganizationDashboard = (brandId: string) => {
  const { stats, isLoading, refetch: refetchStats } = useOrganizationStats(brandId);
  const { data: brandData } = useBrandMembers();
  const { pendingRequests, refetchPendingRequests } = useOrganizationPendingRequests(brandId);
  const { activePolls } = useOrganizationPolls(brandId);
  const { handleMemberAction } = useOrganizationMemberActions(brandId, refetchStats, refetchPendingRequests);

  // Set up real-time subscription
  useOrganizationRealtimeSubscription(brandId, refetchStats);

  return {
    stats,
    isLoading,
    pendingRequests,
    activePolls,
    handleMemberAction,
    brandData
  };
};

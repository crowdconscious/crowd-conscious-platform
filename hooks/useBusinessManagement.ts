
import { useAuth } from '@/contexts/AuthContext';
import { useBusinessMembers } from './useBusinessMembers';

export const useBusinessManagement = () => {
  const { user } = useAuth();
  const { data: businessData, refetch } = useBusinessMembers();

  const businessStatus = {
    hasProfile: !!businessData?.business,
    isPro: user?.user_metadata?.user_type === 'pro' || false,
    isOwner: businessData?.membership?.role === 'owner',
    hasLocation: !!(businessData?.business && 'address' in businessData.business && businessData.business.address),
    canApplyForCertifications: !!businessData?.business && businessData?.membership?.role !== 'member',
  };

  const refreshStatus = async () => {
    await refetch();
  };

  return {
    businessStatus,
    businessData,
    refreshStatus,
  };
};

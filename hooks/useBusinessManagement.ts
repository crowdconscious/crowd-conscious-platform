
import { useAuth } from '@/contexts/AuthContext';
import { useBrandMembers } from './useBrandMembers';

export const useBrandManagement = () => {
  const { user } = useAuth();
  const { data: brandData, refetch } = useBrandMembers();

  const brandStatus = {
    hasProfile: !!brandData?.brand,
    isPro: user?.user_metadata?.user_type === 'pro' || false,
    isOwner: brandData?.membership?.role === 'owner',
    hasLocation: !!(brandData?.brand && 'address' in brandData.brand && brandData.brand.address),
    canApplyForCertifications: !!brandData?.brand && brandData?.membership?.role !== 'member',
  };

  const refreshStatus = async () => {
    await refetch();
  };

  return {
    brandStatus,
    brandData,
    refreshStatus,
  };
};

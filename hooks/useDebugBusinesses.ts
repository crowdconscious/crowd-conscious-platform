
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useDebugBusinesses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['debug-all-businesses', user?.id],
    queryFn: async () => {
      if (!user) return [];

      console.log('🐛 [DEBUG] Fetching ALL business locations for debugging...');
      
      const { data, error } = await supabase
        .from('business_locations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ [DEBUG] Error fetching all businesses:', error);
        throw error;
      }
      
      console.log('🐛 [DEBUG] All businesses in database:', {
        total: data?.length || 0,
        userBusinesses: data?.filter(b => b.owner_id === user.id),
        approvedBusinesses: data?.filter(b => b.status === 'approved'),
        businessesWithCoords: data?.filter(b => b.latitude && b.longitude),
        allData: data
      });
      
      return data;
    },
    enabled: !!user,
    staleTime: 0, // Always fetch fresh data for debugging
    refetchOnWindowFocus: true
  });
};

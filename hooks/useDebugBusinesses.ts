
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useDebugBrandes = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['debug-all-brandes', user?.id],
    queryFn: async () => {
      if (!user) return [];

      console.log('🐛 [DEBUG] Fetching ALL brand locations for debugging...');
      
      const { data, error } = await supabase
        .from('brand_locations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ [DEBUG] Error fetching all brandes:', error);
        throw error;
      }
      
      console.log('🐛 [DEBUG] All brandes in database:', {
        total: data?.length || 0,
        userBrandes: data?.filter(b => b.owner_id === user.id),
        approvedBrandes: data?.filter(b => b.status === 'approved'),
        brandesWithCoords: data?.filter(b => b.latitude && b.longitude),
        allData: data
      });
      
      return data;
    },
    enabled: !!user,
    staleTime: 0, // Always fetch fresh data for debugging
    refetchOnWindowFocus: true
  });
};

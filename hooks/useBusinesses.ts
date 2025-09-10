
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BusinessLocation } from '@/types/business';

export const useBusinesses = () => {
  return useQuery({
    queryKey: ['approved-businesses'],
    queryFn: async () => {
      console.log('🔄 [useBusinesses] Fetching approved businesses from database...');
      
      const { data, error } = await supabase
        .from('business_locations')
        .select('id,name,latitude,longitude,logo_url,status,owner_id')
        .eq('status', 'approved')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) {
        console.error('❌ [useBusinesses] Error fetching businesses:', error);
        throw error;
      }
      
      console.log('✅ [useBusinesses] Successfully fetched businesses:', {
        count: data?.length || 0,
        timestamp: new Date().toLocaleTimeString(),
        businesses: data?.map(b => ({ 
          id: b.id, 
          name: b.name, 
          status: b.status, 
          lat: b.latitude, 
          lng: b.longitude,
          owner_id: b.owner_id 
        }))
      });

      // Debug: Check for any businesses that might be missing coordinates
      const businessesWithoutCoords = data?.filter(b => !b.latitude || !b.longitude);
      if (businessesWithoutCoords && businessesWithoutCoords.length > 0) {
        console.warn('⚠️ [useBusinesses] Found businesses without coordinates:', businessesWithoutCoords);
      }
      
      return data as BusinessLocation[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    meta: {
      errorMessage: 'Failed to load business locations'
    }
  });
};

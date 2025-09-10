
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BrandLocation } from '@/types/brand';

export const useBrandes = () => {
  return useQuery({
    queryKey: ['approved-brandes'],
    queryFn: async () => {
      console.log('🔄 [useBrandes] Fetching approved brandes from database...');
      
      const { data, error } = await supabase
        .from('brand_locations')
        .select('id,name,latitude,longitude,logo_url,status,owner_id')
        .eq('status', 'approved')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) {
        console.error('❌ [useBrandes] Error fetching brandes:', error);
        throw error;
      }
      
      console.log('✅ [useBrandes] Successfully fetched brandes:', {
        count: data?.length || 0,
        timestamp: new Date().toLocaleTimeString(),
        brandes: data?.map(b => ({ 
          id: b.id, 
          name: b.name, 
          status: b.status, 
          lat: b.latitude, 
          lng: b.longitude,
          owner_id: b.owner_id 
        }))
      });

      // Debug: Check for any brandes that might be missing coordinates
      const brandesWithoutCoords = data?.filter(b => !b.latitude || !b.longitude);
      if (brandesWithoutCoords && brandesWithoutCoords.length > 0) {
        console.warn('⚠️ [useBrandes] Found brandes without coordinates:', brandesWithoutCoords);
      }
      
      return data as BrandLocation[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    meta: {
      errorMessage: 'Failed to load brand locations'
    }
  });
};

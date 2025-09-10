
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useBusinessSearch = (searchTerm: string) => {
  return useQuery({
    queryKey: ['business-search', searchTerm],
    queryFn: async () => {
      if (!searchTerm || searchTerm.length < 3) {
        return [];
      }
      const { data, error } = await supabase
        .from('business_locations')
        .select('id, name')
        .ilike('name', `%${searchTerm}%`)
        .eq('status', 'approved')
        .limit(10);

      if (error) {
        throw error;
      }
      return data;
    },
    enabled: searchTerm.length >= 3,
  });
};

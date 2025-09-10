
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useAvailableCertifications = () => {
  return useQuery({
    queryKey: ['available-certifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('name');

      if (error) throw error;
      return data;
    },
  });
};


import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useCertificationChallenges = () => {
    const { user } = useAuth();
  
    return useQuery({
      queryKey: ['certification-challenges', user?.id],
      queryFn: async () => {
        if (!user) return [];
  
        const { data, error } = await supabase
          .from('certification_challenges')
          .select(`
            *,
            certifications(name),
            business_locations(name)
          `)
          // RLS automatically filters for the current business owner
          .order('end_date', { ascending: true });
  
        if (error) {
          console.error('Error fetching certification challenges:', error);
          throw error;
        }
  
        return data;
      },
      enabled: !!user,
    });
};

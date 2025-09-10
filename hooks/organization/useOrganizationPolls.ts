
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useOrganizationPolls = (brandId: string) => {
  const { data: activePolls } = useQuery({
    queryKey: ['active-polls', brandId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('community_polls')
        .select('*')
        .eq('brand_id', brandId)
        .eq('is_organization_poll', true)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!brandId,
  });

  return {
    activePolls,
  };
};

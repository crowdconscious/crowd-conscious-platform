
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { CertificationApplication } from '@/types/certificationApplication';

export const useUserApplications = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['user-certification-applications', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('certification_applications')
        .select(`
          *,
          certifications(name, description),
          business_locations(name)
        `)
        .eq('applicant_id', user.id)
        .order('applied_at', { ascending: false });

      if (error) throw error;
      return data as CertificationApplication[];
    },
    enabled: !!user,
  });
};

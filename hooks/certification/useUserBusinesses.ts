
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { BrandLocation } from '@/types/certificationApplication';

export const useUserBrandes = () => {
  const { user } = useAuth();

  return useQuery<BrandLocation[]>({
    queryKey: ['user-brandes', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      console.log('Fetching brandes for user:', user.id);
      
      // Check for brandes where the user is the owner or has brand profile
      const { data: brandes, error: brandError } = await supabase
        .from('brand_locations')
        .select('id, name, owner_id, status')
        .eq('owner_id', user.id);

      if (brandError) {
        console.error('Error fetching user brandes:', brandError);
        throw brandError;
      }

      console.log('Found brandes:', brandes);

      // Always include a profile-based option if user has brand profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('brand_name, user_type')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return brandes || [];
      }

      const brandList = brandes || [];

      // Add profile-based option if user has brand profile
      if (profile?.brand_name) {
        console.log('User has brand profile, adding profile-based option');
        brandList.unshift({
          id: `profile-${user.id}`, // Virtual ID for profile-based brand
          name: `${profile.brand_name} (Brand Profile)`,
          owner_id: user.id,
          status: 'approved' as const
        });
      }

      return brandList;
    },
    enabled: !!user,
  });
};

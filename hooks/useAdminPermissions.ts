
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useAdminPermissions = () => {
  const { user } = useAuth();

  const { data: userRole, isLoading, error } = useQuery({
    queryKey: ['admin-user-role', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      console.log('Admin page - Checking admin role for user:', user.id);
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin');
      
      console.log('Admin page - Admin role query result:', { data, error });
      
      if (error) {
        console.error('Admin page - Error checking admin role:', error);
        throw error;
      }
      
      return data && data.length > 0 ? data[0] : null;
    },
    enabled: !!user,
    staleTime: 0,
    gcTime: 0,
  });

  console.log('Admin page - user:', user?.id, 'userRole:', userRole, 'isLoading:', isLoading, 'error:', error);

  return {
    user,
    userRole,
    isLoading,
    error,
    hasAccess: !!userRole
  };
};

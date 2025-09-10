
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { verifyAdminRole } from '@/utils/serverValidation';
import { logAdminAction, AUDIT_ACTIONS } from '@/utils/auditLogging';

export const useUserManagement = (currentUserId: string | undefined) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string, role: 'admin' | 'user' | 'moderator' }) => {
      if (!currentUserId || !(await verifyAdminRole(currentUserId))) {
        throw new Error('Unauthorized: Admin role required');
      }

      const { data, error } = await supabase
        .from('user_roles')
        .upsert({ 
          user_id: userId, 
          role: role 
        }, { 
          onConflict: 'user_id' 
        });
      
      if (error) throw error;
      
      await logAdminAction({
        action: AUDIT_ACTIONS.USER_ROLE_ASSIGNED,
        resource_type: 'user_role',
        resource_id: userId,
        user_id: currentUserId,
        details: { role, target_user_id: userId }
      });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast({
        title: "Success",
        description: "Role assigned successfully",
      });
    },
    onError: (error: any) => {
      console.error('Role assignment error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeRoleMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (!currentUserId || !(await verifyAdminRole(currentUserId))) {
        throw new Error('Unauthorized: Admin role required');
      }

      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);
      
      if (error) throw error;
      
      await logAdminAction({
        action: AUDIT_ACTIONS.USER_ROLE_REMOVED,
        resource_type: 'user_role',
        resource_id: userId,
        user_id: currentUserId,
        details: { target_user_id: userId }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast({
        title: "Success",
        description: "Role removed successfully",
      });
    },
    onError: (error: any) => {
      console.error('Role removal error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (!currentUserId || !(await verifyAdminRole(currentUserId))) {
        throw new Error('Unauthorized: Admin role required');
      }

      // Soft delete by updating the profile with deleted_at timestamp
      const { error } = await supabase
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', userId);
      
      if (error) throw error;
      
      await logAdminAction({
        action: AUDIT_ACTIONS.USER_DELETED,
        resource_type: 'user',
        resource_id: userId,
        user_id: currentUserId,
        details: { target_user_id: userId }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    },
    onError: (error: any) => {
      console.error('User deletion error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    assignRoleMutation,
    removeRoleMutation,
    deleteUserMutation,
  };
};

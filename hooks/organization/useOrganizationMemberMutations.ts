
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export const useOrganizationMemberMutations = (userOrganization: any) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const inviteMemberMutation = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: 'member' | 'admin' }) => {
      if (!userOrganization?.id || !user) {
        throw new Error('Organization or user not found');
      }

      // Create a pending invitation instead of directly adding to members
      const { data, error } = await supabase
        .from('business_invitations')
        .insert([
          {
            business_id: userOrganization.id,
            inviter_id: user.id,
            email,
            role,
          },
        ])
        .select('id')
        .single();

      if (error) throw error;
      return { success: true, invitationId: data?.id };
    },
    onSuccess: () => {
      toast({
        title: 'Invitation created',
        description:
          "We've generated an invite for this email. Share the invite link from your organization dashboard.",
      });
      queryClient.invalidateQueries({ queryKey: ['user-organization'] });
    },
    onError: (error) => {
      console.error('Error inviting member:', error);
      toast({
        title: 'Error',
        description:
          "Failed to create invitation. Ensure this email doesn't already have a pending invite.",
        variant: 'destructive',
      });
    },
  });

  const updateMemberRoleMutation = useMutation({
    mutationFn: async ({ memberId, status }: { memberId: string; status?: string }) => {
      console.log('Updating member status:', { memberId, status });

      if (!memberId) {
        throw new Error('Member ID is required');
      }

      // First, try to update the member status directly
      const updateData: any = { updated_at: new Date().toISOString() };
      if (status) updateData.status = status;

      console.log('Attempting to update member with data:', updateData);

      const { data: updateResult, error: updateError } = await supabase
        .from('business_members')
        .update(updateData)
        .eq('id', memberId)
        .select('*, user_id')
        .single();

      if (updateError) {
        console.error('Error updating member:', updateError);
        throw new Error(`Failed to update member: ${updateError.message}`);
      }

      if (!updateResult) {
        throw new Error('No member found to update');
      }

      console.log('Member update successful:', updateResult);

      // If accepting a member, upgrade user to 'pro' status
      if (status === 'accepted' && updateResult.user_id) {
        console.log('Upgrading user to pro status:', updateResult.user_id);

        const { error: profileError } = await supabase
          .from('profiles')
          .update({ user_type: 'pro' })
          .eq('id', updateResult.user_id);

        if (profileError) {
          console.error('Error upgrading user to pro:', profileError);
          // Don't throw here, as the main action (accepting member) was successful
        } else {
          console.log('User upgraded to pro status successfully');
        }
      }

      return { success: true, member: updateResult };
    },
    onSuccess: () => {
      toast({
        title: 'Member updated',
        description: 'Member has been updated successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['user-organization'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats'] });
    },
    onError: (error) => {
      console.error('Error updating member:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to update member. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      console.log('Removing member:', memberId);

      if (!memberId) {
        throw new Error('Member ID is required');
      }

      const { error } = await supabase.from('business_members').delete().eq('id', memberId);

      if (error) {
        console.error('Error removing member:', error);
        throw new Error(`Failed to remove member: ${error.message}`);
      }

      console.log('Member removed successfully');
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: 'Member removed',
        description: 'Member has been removed successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['user-organization'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats'] });
    },
    onError: (error) => {
      console.error('Error removing member:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to remove member. Please try again.',
        variant: 'destructive',
      });
    },
  });

  return {
    inviteMemberMutation,
    updateMemberRoleMutation,
    removeMemberMutation,
  };
};

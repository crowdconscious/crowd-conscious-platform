
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useBusinessMemberActions = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateMemberMutation = useMutation({
    mutationFn: async ({ memberId, status, role, can_create_polls, can_apply_for_certifications, can_post_as_org }: { 
      memberId: string, 
      status?: 'accepted' | 'declined', 
      role?: 'admin' | 'member',
      can_create_polls?: boolean,
      can_apply_for_certifications?: boolean,
      can_post_as_org?: boolean
    }) => {
      console.log('Starting member update mutation for:', memberId);
      
      const updateData: { 
        status?: 'accepted' | 'declined'; 
        role?: 'admin' | 'member',
        can_create_polls?: boolean,
        can_apply_for_certifications?: boolean,
        can_post_as_org?: boolean,
        updated_at?: string
      } = {
        updated_at: new Date().toISOString()
      };
      
      if (status) updateData.status = status;
      
      if (role) {
        updateData.role = role;
        if (role === 'admin') {
          updateData.can_create_polls = true;
          updateData.can_apply_for_certifications = true;
          updateData.can_post_as_org = true;
        } else if (role === 'member') {
          updateData.can_create_polls = false;
          updateData.can_apply_for_certifications = false;
          updateData.can_post_as_org = false;
        }
      } else {
        if (can_create_polls !== undefined) updateData.can_create_polls = can_create_polls;
        if (can_apply_for_certifications !== undefined) updateData.can_apply_for_certifications = can_apply_for_certifications;
        if (can_post_as_org !== undefined) updateData.can_post_as_org = can_post_as_org;
      }
      
      // Get member data first
      const { data: member, error: fetchError } = await supabase
        .from('business_members')
        .select('user_id, business_id')
        .eq('id', memberId)
        .single();
      
      if (fetchError || !member) {
        throw new Error("Could not find member.");
      }

      console.log('Updating member with data:', updateData);
      
      // Remove .single() to avoid errors when no rows are returned
      const { data: updateResult, error } = await supabase
        .from('business_members')
        .update(updateData)
        .eq('id', memberId)
        .select('*');
      
      if (error) {
        console.error('Member update error:', error);
        throw error;
      }
      
      if (!updateResult || updateResult.length === 0) {
        throw new Error("Failed to update member - no rows affected");
      }
      
      console.log('Member update successful:', updateResult);

      // If accepting a member, upgrade user to 'pro' status
      if (status === 'accepted') {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ user_type: 'pro' })
          .eq('id', member.user_id);
          
        if (profileError) {
          console.error("Failed to upgrade user to 'pro'", profileError);
        } else {
          console.log("User upgraded to 'pro' status");
        }
      }
      
      return { updateResult: updateResult[0], businessId: member.business_id };
    },
    onSuccess: (data) => {
      console.log('Member update mutation completed successfully');
      toast({ 
        title: 'Success', 
        description: 'Member updated successfully.' 
      });
      
      // Invalidate all relevant queries immediately
      queryClient.invalidateQueries({ queryKey: ['business-admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
      
      // Also invalidate queries with business ID if available
      if (data.businessId) {
        queryClient.invalidateQueries({ queryKey: ['organization-stats', data.businessId] });
        queryClient.invalidateQueries({ queryKey: ['pending-requests', data.businessId] });
      }
    },
    onError: (error: any) => {
      console.error('Member update mutation failed:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to update member', 
        variant: 'destructive' 
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      console.log('Starting member removal for:', memberId);
      
      // Get member data first for cleanup
      const { data: member, error: fetchError } = await supabase
        .from('business_members')
        .select('user_id, business_id')
        .eq('id', memberId)
        .single();
      
      if (fetchError) {
        console.error('Error fetching member for removal:', fetchError);
      }
      
      const { error } = await supabase
        .from('business_members')
        .delete()
        .eq('id', memberId);
      
      if (error) {
        console.error('Member removal error:', error);
        throw error;
      }
      
      console.log('Member removed successfully');
      return { businessId: member?.business_id };
    },
    onSuccess: (data) => {
      console.log('Member removal mutation completed successfully');
      toast({ 
        title: 'Success', 
        description: 'Member removed successfully.' 
      });
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['business-admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
      
      if (data.businessId) {
        queryClient.invalidateQueries({ queryKey: ['organization-stats', data.businessId] });
        queryClient.invalidateQueries({ queryKey: ['pending-requests', data.businessId] });
      }
    },
    onError: (error: any) => {
      console.error('Member removal mutation failed:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to remove member', 
        variant: 'destructive' 
      });
    },
  });

  return { updateMemberMutation, removeMemberMutation };
};

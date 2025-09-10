
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export const useOrganizationMemberActions = (businessId: string, refetchStats: () => Promise<any>, refetchPendingRequests: () => Promise<any>) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleMemberAction = async (memberId: string, action: 'accept' | 'decline') => {
    try {
      console.log(`Processing ${action} action for member ${memberId}`);
      
      // First, get the member data to find the user_id
      const { data: memberData, error: fetchError } = await supabase
        .from('business_members')
        .select('user_id, status, business_id')
        .eq('id', memberId)
        .single();

      if (fetchError || !memberData) {
        console.error('Error fetching member data:', fetchError);
        throw new Error('Could not find member');
      }

      console.log('Found member data before update:', memberData);
      
      // Use proper typing for the status field
      const newStatus: 'accepted' | 'declined' = action === 'accept' ? 'accepted' : 'declined';
      const updateData = { 
        status: newStatus,
        updated_at: new Date().toISOString()
      };
      
      console.log('Updating member with data:', updateData);
      
      // Remove .single() to avoid the error and just check if any rows were affected
      const { data: updateResult, error: updateError } = await supabase
        .from('business_members')
        .update(updateData)
        .eq('id', memberId)
        .select('*');

      if (updateError) {
        console.error('Error updating member status:', updateError);
        throw updateError;
      }
      
      if (!updateResult || updateResult.length === 0) {
        console.error('No rows were updated - possibly due to permissions');
        throw new Error('Failed to update member status - insufficient permissions');
      }
      
      console.log('Update result:', updateResult);
      
      // If accepting, upgrade user to 'pro' status
      if (action === 'accept') {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ user_type: 'pro' })
          .eq('id', memberData.user_id);
        
        if (profileError) {
          console.error('Error upgrading user to pro:', profileError);
        } else {
          console.log('User upgraded to pro status');
        }
      }
      
      // Show success message
      toast({
        title: "Success",
        description: `Member ${action === 'accept' ? 'accepted' : 'declined'} successfully`,
      });
      
      // Clear all relevant caches immediately
      console.log('Clearing all caches and refetching data...');
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats'] });
      queryClient.invalidateQueries({ queryKey: ['business-admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests', businessId] });
      queryClient.invalidateQueries({ queryKey: ['organization-stats', businessId] });
      
      // Force immediate refetch with verification
      setTimeout(async () => {
        console.log('Refetching data after member action...');
        await Promise.all([
          refetchPendingRequests(),
          refetchStats(),
        ]);
        
        // Verify the update worked by checking the member status
        const { data: verificationData } = await supabase
          .from('business_members')
          .select('status')
          .eq('id', memberId)
          .single();
        
        console.log('Verification - member status after update:', verificationData?.status);
        
        if (verificationData?.status !== newStatus) {
          console.error('Member status update verification failed!');
          toast({
            title: "Warning",
            description: "Update may not have been applied correctly. Please refresh the page.",
            variant: "destructive",
          });
        }
      }, 500);
      
    } catch (error) {
      console.error('Error in handleMemberAction:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to update member status',
        variant: "destructive",
      });
    }
  };

  return {
    handleMemberAction,
  };
};

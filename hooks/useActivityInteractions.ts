
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useActivityInteractions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isInteracting, setIsInteracting] = useState(false);

  const interactMutation = useMutation({
    mutationFn: async ({ 
      activityType, 
      activityId, 
      interactionType, 
      commentText 
    }: {
      activityType: string;
      activityId: string;
      interactionType: 'like' | 'share' | 'comment';
      commentText?: string;
    }) => {
      if (!user) throw new Error('User not authenticated');

      if (interactionType === 'like' || interactionType === 'share') {
        // Check if interaction already exists
        const { data: existing } = await supabase
          .from('activity_interactions')
          .select('id')
          .eq('user_id', user.id)
          .eq('activity_id', activityId)
          .eq('interaction_type', interactionType)
          .single();

        if (existing) {
          // Remove existing interaction
          const { error } = await supabase
            .from('activity_interactions')
            .delete()
            .eq('id', existing.id);
          
          if (error) throw error;
          return { action: 'removed' };
        }
      }

      // Add new interaction
      const { error } = await supabase
        .from('activity_interactions')
        .insert({
          user_id: user.id,
          activity_type: activityType,
          activity_id: activityId,
          interaction_type: interactionType,
          comment_text: commentText
        });

      if (error) throw error;
      return { action: 'added' };
    },
    onMutate: () => setIsInteracting(true),
    onSettled: () => setIsInteracting(false),
    onSuccess: (data, variables) => {
      const action = data.action === 'added' ? 'added' : 'removed';
      const interactionName = variables.interactionType === 'like' ? 'like' : 
                             variables.interactionType === 'share' ? 'share' : 'comment';
      
      toast({
        title: `${interactionName.charAt(0).toUpperCase() + interactionName.slice(1)} ${action}`,
        description: `You have ${action} your ${interactionName}.`
      });
      
      queryClient.invalidateQueries({ queryKey: ['polls'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update interaction. Please try again.',
        variant: 'destructive'
      });
      console.error('Interaction error:', error);
    }
  });

  const interact = (activityType: string, activityId: string, interactionType: 'like' | 'share' | 'comment', commentText?: string) => {
    interactMutation.mutate({ activityType, activityId, interactionType, commentText });
  };

  return {
    interact,
    isInteracting
  };
};

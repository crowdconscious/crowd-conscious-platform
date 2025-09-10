
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { CreateChallengeParams } from '@/types/challenge';

export const useChallengeMutations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const createChallengeMutation = useMutation({
    mutationFn: async (challengeData: CreateChallengeParams) => {
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('community_challenges')
        .insert({
          title: challengeData.title,
          description: challengeData.description,
          start_date: challengeData.startDate.toISOString(),
          end_date: challengeData.endDate.toISOString(),
          max_participants: challengeData.maxParticipants,
          organizer_id: user.id,
          certification_id: challengeData.certificationId,
          current_participants: 0,
          status: 'active',
          flyer_image_url: challengeData.flyerImageUrl,
          external_link: challengeData.externalLink
        });

      if (error) throw error;
    },
    onMutate: () => setIsCreating(true),
    onSettled: () => setIsCreating(false),
    onSuccess: () => {
      toast({
        title: 'Challenge Created',
        description: 'Your sustainability challenge has been created successfully!'
      });
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create challenge. Please try again.',
        variant: 'destructive'
      });
      console.error('Create challenge error:', error);
    }
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async ({ challengeId, isJoining: joining }: { challengeId: string; isJoining: boolean }) => {
      if (!user) throw new Error('User not authenticated');

      if (joining) {
        const { error } = await supabase
          .from('challenge_participants' as any)
          .insert({
            challenge_id: challengeId,
            user_id: user.id
          });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('challenge_participants' as any)
          .delete()
          .eq('challenge_id', challengeId)
          .eq('user_id', user.id);
        if (error) throw error;
      }
    },
    onMutate: () => setIsJoining(true),
    onSettled: () => setIsJoining(false),
    onSuccess: (_, variables) => {
      toast({
        title: variables.isJoining ? 'Joined Challenge' : 'Left Challenge',
        description: variables.isJoining ? 'You have joined the challenge!' : 'You have left the challenge.'
      });
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update challenge participation. Please try again.',
        variant: 'destructive'
      });
      console.error('Join challenge error:', error);
    }
  });

  const createChallenge = (challengeData: CreateChallengeParams) => {
    createChallengeMutation.mutate(challengeData);
  };

  const joinChallenge = (challengeId: string, isCurrentlyJoined: boolean) => {
    joinChallengeMutation.mutate({ challengeId, isJoining: !isCurrentlyJoined });
  };

  return {
    createChallenge,
    isCreating,
    joinChallenge,
    isJoining
  };
};


import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { CreatePollParams, VoteParams, TextResponseParams } from '@/types/poll';

export const usePollMutations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const voteMutation = useMutation({
    mutationFn: async ({ pollId, optionId }: VoteParams) => {
      if (!user) throw new Error('Must be authenticated to vote');

      console.log('Voting for poll:', pollId, 'option:', optionId, 'user:', user.id);

      // First, check if user already voted for this poll
      const { data: existingVote } = await supabase
        .from('poll_votes')
        .select('*')
        .eq('poll_id', pollId)
        .eq('user_id', user.id)
        .single();

      if (existingVote) {
        // User already voted, update their vote
        const { error } = await supabase
          .from('poll_votes')
          .update({ option_id: optionId })
          .eq('poll_id', pollId)
          .eq('user_id', user.id);

        if (error) throw error;
        console.log('Updated existing vote');
      } else {
        // New vote
        const { error } = await supabase
          .from('poll_votes')
          .insert({
            poll_id: pollId,
            option_id: optionId,
            user_id: user.id
          });

        if (error) throw error;
        console.log('Created new vote');
      }
    },
    onSuccess: () => {
      toast({
        title: "Vote recorded!",
        description: "Your vote has been successfully recorded.",
      });
      queryClient.invalidateQueries({ queryKey: ['polls'] });
      queryClient.invalidateQueries({ queryKey: ['organization-polls'] });
    },
    onError: (error) => {
      console.error('Vote error:', error);
      toast({
        title: "Error voting",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submitTextResponseMutation = useMutation({
    mutationFn: async ({ pollId, responseText }: TextResponseParams) => {
      if (!user) throw new Error('Must be authenticated to submit response');

      const { error } = await supabase
        .from('poll_text_responses')
        .upsert({
          poll_id: pollId,
          response_text: responseText,
          user_id: user.id
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Response submitted!",
        description: "Your response has been successfully submitted.",
      });
      queryClient.invalidateQueries({ queryKey: ['polls'] });
      queryClient.invalidateQueries({ queryKey: ['organization-polls'] });
    },
    onError: (error) => {
      toast({
        title: "Error submitting response",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createPollMutation = useMutation({
    mutationFn: async ({ 
      question, 
      description, 
      options, 
      expiresAt,
      pollType,
      isOrganizationPoll,
      businessId
    }: CreatePollParams) => {
      if (!user) throw new Error('Must be authenticated to create polls');

      // Create the poll
      const { data: pollData, error: pollError } = await supabase
        .from('community_polls')
        .insert({
          question,
          description,
          creator_id: user.id,
          expires_at: expiresAt?.toISOString(),
          poll_type: pollType || 'multiple_choice',
          is_organization_poll: isOrganizationPoll || false,
          organization_members_only: isOrganizationPoll || false,
          business_id: businessId
        })
        .select()
        .single();

      if (pollError) throw pollError;

      // Only create options for multiple choice polls
      if (pollType === 'multiple_choice' && options && options.length > 0) {
        const optionsData = options.map(option => ({
          poll_id: pollData.id,
          option_text: option
        }));

        const { error: optionsError } = await supabase
          .from('poll_options')
          .insert(optionsData);

        if (optionsError) throw optionsError;
      }
      
      // Create a shareable link for the poll automatically
      try {
        const { data: linkToken } = await supabase.rpc('generate_link_token');
        if (linkToken) {
          await supabase
            .from('shareable_links')
            .insert({
              content_type: 'poll',
              content_id: pollData.id,
              link_token: linkToken,
              created_by: user.id,
              expires_at: expiresAt ? expiresAt.toISOString() : null
            });
        }
      } catch (error) {
        console.error("Failed to create shareable link:", error);
        // Continue anyway, the poll is created successfully
      }

      return pollData;
    },
    onSuccess: () => {
      toast({
        title: "Poll created!",
        description: "Your poll has been created and is now live.",
      });
      queryClient.invalidateQueries({ queryKey: ['polls'] });
      queryClient.invalidateQueries({ queryKey: ['organization-polls'] });
    },
    onError: (error) => {
      toast({
        title: "Error creating poll",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    vote: voteMutation.mutate,
    isVoting: voteMutation.isPending,
    submitTextResponse: submitTextResponseMutation.mutate,
    isSubmittingTextResponse: submitTextResponseMutation.isPending,
    createPoll: createPollMutation.mutate,
    isCreatingPoll: createPollMutation.isPending,
  };
};

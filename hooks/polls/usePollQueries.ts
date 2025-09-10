
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Poll } from '@/types/poll';

export const usePollQueries = () => {
  const { user } = useAuth();

  const { data: polls = [], isLoading, error } = useQuery({
    queryKey: ['polls'],
    queryFn: async () => {
      console.log('🔄 Fetching public polls...');
      
      try {
        // First get the polls with basic info - only non-organization polls for general community
        const { data: pollsData, error: pollsError } = await supabase
          .from('community_polls')
          .select(`
            *,
            profiles!community_polls_creator_id_fkey(full_name)
          `)
          .eq('is_active', true)
          .eq('is_organization_poll', false)
          .order('created_at', { ascending: false });

        if (pollsError) {
          console.error('❌ Error fetching polls:', pollsError);
          throw pollsError;
        }

        console.log('✅ Fetched polls data:', pollsData?.length || 0, 'polls');
        
        if (!pollsData || pollsData.length === 0) {
          console.log('📝 No polls found, returning empty array');
          return [];
        }

        const transformedPolls = await transformPollsData(pollsData, user);
        console.log('✅ Transformed polls:', transformedPolls.length);
        return transformedPolls;
      } catch (error) {
        console.error('💥 Error in poll query:', error);
        throw error;
      }
    },
    enabled: !!user,
    staleTime: 30000, // Consider data fresh for 30 seconds
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    polls,
    isLoading,
    error,
  };
};

// Hook for organization-specific polls
export const useOrganizationPolls = (businessId?: string) => {
  const { user } = useAuth();

  const { data: organizationPolls = [], isLoading, error } = useQuery({
    queryKey: ['organization-polls', businessId],
    queryFn: async () => {
      if (!businessId) {
        console.log('📝 No businessId provided for organization polls');
        return [];
      }

      console.log('🔄 Fetching organization polls for business:', businessId);

      try {
        // Get organization polls for specific business
        const { data: pollsData, error: pollsError } = await supabase
          .from('community_polls')
          .select(`
            *,
            profiles!community_polls_creator_id_fkey(full_name)
          `)
          .eq('is_active', true)
          .eq('is_organization_poll', true)
          .eq('business_id', businessId)
          .order('created_at', { ascending: false });

        if (pollsError) {
          console.error('❌ Error fetching organization polls:', pollsError);
          throw pollsError;
        }

        console.log('✅ Fetched organization polls:', pollsData?.length || 0, 'polls');
        
        if (!pollsData || pollsData.length === 0) {
          return [];
        }

        return await transformPollsData(pollsData, user);
      } catch (error) {
        console.error('💥 Error in organization poll query:', error);
        throw error;
      }
    },
    enabled: !!user && !!businessId,
    staleTime: 30000,
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    organizationPolls,
    isLoading,
    error,
  };
};

// Helper function to transform polls data
async function transformPollsData(pollsData: any[], user: any): Promise<Poll[]> {
  console.log('🔄 Transforming polls data for', pollsData.length, 'polls');
  
  return await Promise.all(
    pollsData.map(async (poll, index) => {
      try {
        console.log(`🔄 Processing poll ${index + 1}/${pollsData.length}: ${poll.question}`);
        
        // Get poll options
        const { data: options = [], error: optionsError } = await supabase
          .from('poll_options')
          .select('*')
          .eq('poll_id', poll.id)
          .order('created_at', { ascending: true });

        if (optionsError) {
          console.error('❌ Error fetching options for poll', poll.id, ':', optionsError);
          // Continue with empty options rather than failing
        }

        // Aggregate votes including anonymous responses in a single pass
        // Fetch all authenticated votes for this poll
        const { data: authVotes = [], error: authVotesError } = await supabase
          .from('poll_votes')
          .select('option_id')
          .eq('poll_id', poll.id);

        if (authVotesError) {
          console.error('❌ Error fetching authenticated votes for poll', poll.id, ':', authVotesError);
        }

        // Fetch all anonymous responses for this poll (both option votes and text)
        const { data: anonResponses = [], error: anonError } = await supabase
          .from('anonymous_poll_responses')
          .select('option_id, response_text')
          .eq('poll_id', poll.id);

        if (anonError) {
          console.error('❌ Error fetching anonymous poll responses for poll', poll.id, ':', anonError);
        }

        // Build counts per option
        const authVoteCounts: Record<string, number> = {};
        for (const v of authVotes || []) {
          if (v.option_id) authVoteCounts[v.option_id] = (authVoteCounts[v.option_id] || 0) + 1;
        }
        const anonVoteCounts: Record<string, number> = {};
        for (const r of anonResponses || []) {
          if (r.option_id) anonVoteCounts[r.option_id] = (anonVoteCounts[r.option_id] || 0) + 1;
        }

        const optionsWithCounts = (options || []).map((option) => ({
          id: option.id,
          option_text: option.option_text,
          votes_count: (authVoteCounts[option.id] || 0) + (anonVoteCounts[option.id] || 0),
          poll_id: poll.id,
        }));

        // Get user's vote for this poll (if any)
        let userVote = undefined;
        if (user) {
          try {
            const { data: userVoteData, error: voteError } = await supabase
              .from('poll_votes')
              .select('option_id')
              .eq('poll_id', poll.id)
              .eq('user_id', user.id)
              .maybeSingle();

            if (voteError) {
              console.error('❌ Error fetching user vote for poll', poll.id, ':', voteError);
            } else {
              userVote = userVoteData?.option_id;
            }
          } catch (error) {
            console.error('❌ Error processing user vote for poll', poll.id, ':', error);
          }
        }

        // Calculate total votes
        const totalVotes = optionsWithCounts.reduce((sum, option) => sum + option.votes_count, 0);

        // Get text responses combining authenticated and anonymous
        let textResponses = [] as any[];
        try {
          const [{ data: textResponsesData = [], error: textError }, { data: anonText = [], error: anonTextError }] = await Promise.all([
            supabase
              .from('poll_text_responses')
              .select('*')
              .eq('poll_id', poll.id)
              .order('created_at', { ascending: false }),
            supabase
              .from('anonymous_poll_responses')
              .select('response_text, created_at')
              .eq('poll_id', poll.id)
          ]);

          if (textError) {
            console.error('❌ Error fetching text responses for poll', poll.id, ':', textError);
          }
          if (anonTextError) {
            console.error('❌ Error fetching anonymous text responses for poll', poll.id, ':', anonTextError);
          }

          textResponses = [
            ...(textResponsesData || []).map((response: any) => ({
              id: response.id,
              response_text: response.response_text,
              user_id: response.user_id,
              created_at: response.created_at,
            })),
            // Map anonymous text responses (no user_id)
            ...((anonText || []).filter((r: any) => !!r.response_text).map((r: any, idx: number) => ({
              id: `anon-${poll.id}-${idx}`,
              response_text: r.response_text,
              user_id: 'anonymous',
              created_at: r.created_at,
            }))),
          ];
        } catch (error) {
          console.error('❌ Error processing text responses for poll', poll.id, ':', error);
        }

        const transformedPoll = {
          id: poll.id,
          question: poll.question,
          description: poll.description,
          expires_at: poll.expires_at,
          is_active: poll.is_active,
          created_at: poll.created_at,
          creator_id: poll.creator_id,
          creator_name: poll.profiles?.full_name,
          poll_type: (poll.poll_type as 'multiple_choice' | 'text_response') || 'multiple_choice',
          is_organization_poll: poll.is_organization_poll,
          organization_members_only: poll.organization_members_only,
          business_id: poll.business_id,
          options: optionsWithCounts,
          total_votes: totalVotes,
          user_vote: userVote,
          text_responses: textResponses
        };

        console.log('✅ Successfully transformed poll:', poll.question);
        return transformedPoll;
      } catch (error) {
        console.error('💥 Error transforming poll', poll.id, ':', error);
        // Return a basic poll structure to prevent complete failure
        return {
          id: poll.id,
          question: poll.question || 'Untitled Poll',
          description: poll.description,
          expires_at: poll.expires_at,
          is_active: poll.is_active,
          created_at: poll.created_at,
          creator_id: poll.creator_id,
          creator_name: poll.profiles?.full_name,
          poll_type: (poll.poll_type as 'multiple_choice' | 'text_response') || 'multiple_choice',
          is_organization_poll: poll.is_organization_poll || false,
          organization_members_only: poll.organization_members_only || false,
          business_id: poll.business_id,
          options: [],
          total_votes: 0,
          user_vote: undefined,
          text_responses: []
        };
      }
    })
  );
}

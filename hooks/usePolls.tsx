
import { usePollQueries, useOrganizationPolls } from './polls/usePollQueries';
import { usePollMutations } from './polls/usePollMutations';
import { usePollSubscriptions } from './polls/usePollSubscriptions';
import { useAuth } from '@/contexts/AuthContext';

export const usePolls = (businessId?: string) => {
  const { user } = useAuth();
  const { polls, isLoading, error } = usePollQueries();
  const { organizationPolls, isLoading: isLoadingOrgPolls } = useOrganizationPolls(businessId);
  const { 
    vote, 
    isVoting, 
    submitTextResponse, 
    isSubmittingTextResponse,
    createPoll, 
    isCreatingPoll 
  } = usePollMutations();
  
  // Always call the subscription hook, but only activate when user exists
  usePollSubscriptions(user);

  return {
    polls,
    organizationPolls,
    isLoading: isLoading || isLoadingOrgPolls,
    error,
    vote,
    isVoting,
    submitTextResponse,
    isSubmittingTextResponse,
    createPoll,
    isCreatingPoll,
  };
};

export type { Poll, PollOption, CreatePollParams, VoteParams, TextResponseParams } from '@/types/poll';

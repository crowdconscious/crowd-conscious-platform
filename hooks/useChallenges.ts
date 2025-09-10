
import { useChallengeQueries } from './challenges/useChallengeQueries';
import { useChallengeMutations } from './challenges/useChallengeMutations';

export const useChallenges = () => {
  const { challenges, isLoading } = useChallengeQueries();
  const { createChallenge, isCreating, joinChallenge, isJoining } = useChallengeMutations();

  return {
    challenges,
    isLoading,
    createChallenge,
    isCreating,
    joinChallenge,
    isJoining
  };
};

// Re-export types for backward compatibility
export type { Challenge, CreateChallengeParams } from '@/types/challenge';

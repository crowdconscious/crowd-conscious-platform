import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VotingInterface from './VotingInterface';
import VotingPowerDisplay from './VotingPowerDisplay';
import BrandValidationWorkflow from './BrandValidationWorkflow';
import RewardTokenEconomy from '../rewards/RewardTokenEconomy';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Proposal {
  id: string;
  title: string;
  description: string;
  proposal_type: string;
  status: string;
  voting_ends_at: string;
  total_votes_cast: number;
  approve_votes: number;
  reject_votes: number;
  abstain_votes: number;
  total_voting_power: number;
  required_approval_percentage: number;
}

interface UserVote {
  proposal_id: string;
  vote_value: string;
}

interface CommunityGovernanceProps {
  communityId: string;
  isManager: boolean;
}

const CommunityGovernance: React.FC<CommunityGovernanceProps> = ({
  communityId,
  isManager
}) => {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [userVotes, setUserVotes] = useState<UserVote[]>([]);
  const [userVotingPower, setUserVotingPower] = useState(1);
  const [userRole, setUserRole] = useState<'founder' | 'moderator' | 'admin' | 'member' | 'brand_partner'>('member');
  const [activityScore, setActivityScore] = useState(0);
  const [contributionsCount, setContributionsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [communityId, user]);

  const fetchData = async () => {
    if (!user) return;

    // Mock data until database migration is complete
    setProposals([
      {
        id: '1',
        title: 'Brand Validation: EcoClean Solutions',
        description: 'Community vote to validate EcoClean Solutions for certification partnership.',
        proposal_type: 'brand_validation',
        status: 'active',
        voting_ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        total_votes_cast: 12,
        approve_votes: 8,
        reject_votes: 3,
        abstain_votes: 1,
        total_voting_power: 45,
        required_approval_percentage: 60
      }
    ]);
    
    setUserVotes([]);
    setUserVotingPower(3);
    setUserRole('member');
    setActivityScore(150);
    setContributionsCount(8);
    setLoading(false);
  };

  const handleVoteSuccess = () => {
    fetchData(); // Refresh data after voting
  };

  // Mock recent votes for the voting power display
  const recentVotes = userVotes.slice(0, 5).map((vote, index) => ({
    id: vote.proposal_id,
    proposalTitle: proposals.find(p => p.id === vote.proposal_id)?.title || 'Proposal',
    vote: vote.vote_value as 'approve' | 'reject' | 'abstain',
    date: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString()
  }));

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse text-muted-foreground">Loading governance data...</div>
      </div>
    );
  }

  return (
    <Tabs defaultValue="voting" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="voting">Active Votes</TabsTrigger>
        <TabsTrigger value="power">Voting Power</TabsTrigger>
        <TabsTrigger value="validation">Brand Validation</TabsTrigger>
        <TabsTrigger value="rewards">Rewards</TabsTrigger>
      </TabsList>

      <TabsContent value="voting" className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Active Community Proposals</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Vote on important community decisions and shape the future of this certification.
          </p>
        </div>

        {proposals.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No active proposals at this time.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Check back later for community voting opportunities.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {proposals.map((proposal) => {
              const hasVoted = userVotes.some(vote => vote.proposal_id === proposal.id);
              return (
                <VotingInterface
                  key={proposal.id}
                  proposal={proposal}
                  userVotingPower={userVotingPower}
                  hasVoted={hasVoted}
                  onVoteSuccess={handleVoteSuccess}
                />
              );
            })}
          </div>
        )}
      </TabsContent>

      <TabsContent value="power" className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Your Voting Power</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Track your community status, voting power, and role progression.
          </p>
        </div>

        <VotingPowerDisplay
          currentRole={userRole}
          votingPower={userVotingPower}
          activityScore={activityScore}
          contributionsCount={contributionsCount}
          recentVotes={recentVotes}
        />
      </TabsContent>

      <TabsContent value="validation" className="space-y-6">
        <BrandValidationWorkflow
          communityId={communityId}
          isManager={isManager}
        />
      </TabsContent>

      <TabsContent value="rewards" className="space-y-6">
        <RewardTokenEconomy
          communityId={communityId}
          isManager={isManager}
        />
      </TabsContent>
    </Tabs>
  );
};

export default CommunityGovernance;
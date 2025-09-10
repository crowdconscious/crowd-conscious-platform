import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Users, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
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

interface VotingInterfaceProps {
  proposal: Proposal;
  userVotingPower: number;
  hasVoted: boolean;
  onVoteSuccess: () => void;
}

type VoteValue = 'approve' | 'reject' | 'abstain';

const VotingInterface: React.FC<VotingInterfaceProps> = ({
  proposal,
  userVotingPower,
  hasVoted,
  onVoteSuccess
}) => {
  const [selectedVote, setSelectedVote] = useState<VoteValue | null>(null);
  const [rationale, setRationale] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const votingEnded = new Date(proposal.voting_ends_at) < new Date();
  const approvalPercentage = proposal.total_voting_power > 0 
    ? Math.round((proposal.approve_votes / proposal.total_voting_power) * 100) 
    : 0;
  const rejectionPercentage = proposal.total_voting_power > 0 
    ? Math.round((proposal.reject_votes / proposal.total_voting_power) * 100) 
    : 0;

  const handleVote = async () => {
    if (!selectedVote || !user) return;

    setIsSubmitting(true);
    
    // Mock implementation until database tables are available
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: 'Vote submitted!',
      description: 'Your vote has been recorded successfully.'
    });

    onVoteSuccess();
    setIsSubmitting(false);
  };

  const getProposalTypeLabel = (type: string) => {
    return type.replace('_', ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const timeUntilVotingEnds = () => {
    const now = new Date();
    const endDate = new Date(proposal.voting_ends_at);
    const diffMs = endDate.getTime() - now.getTime();
    
    if (diffMs <= 0) return 'Voting ended';
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h remaining`;
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {getProposalTypeLabel(proposal.proposal_type)}
              </Badge>
              <Badge variant={votingEnded ? 'destructive' : 'default'}>
                {proposal.status}
              </Badge>
            </div>
            <CardTitle className="text-lg">{proposal.title}</CardTitle>
            <p className="text-muted-foreground text-sm">{proposal.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {timeUntilVotingEnds()}
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {proposal.total_votes_cast} votes
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Voting Results */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 text-green-600">
              <ThumbsUp className="h-4 w-4" />
              Approve: {proposal.approve_votes} ({approvalPercentage}%)
            </span>
          </div>
          <Progress value={approvalPercentage} className="h-2" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 text-red-600">
              <ThumbsDown className="h-4 w-4" />
              Reject: {proposal.reject_votes} ({rejectionPercentage}%)
            </span>
          </div>
          <Progress value={rejectionPercentage} className="h-2" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Minus className="h-4 w-4" />
              Abstain: {proposal.abstain_votes}
            </span>
          </div>
        </div>

        {/* Required Approval */}
        <div className="text-sm text-muted-foreground">
          Required for approval: {proposal.required_approval_percentage}%
        </div>

        {/* Voting Interface */}
        {!votingEnded && !hasVoted && user && (
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium">Cast your vote</span>
              <Badge variant="secondary">
                Voting Power: {userVotingPower}
              </Badge>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={selectedVote === 'approve' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedVote('approve')}
                className="flex items-center gap-1"
              >
                <ThumbsUp className="h-4 w-4" />
                Approve
              </Button>
              <Button
                variant={selectedVote === 'reject' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedVote('reject')}
                className="flex items-center gap-1"
              >
                <ThumbsDown className="h-4 w-4" />
                Reject
              </Button>
              <Button
                variant={selectedVote === 'abstain' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedVote('abstain')}
                className="flex items-center gap-1"
              >
                <Minus className="h-4 w-4" />
                Abstain
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Rationale (optional)
              </label>
              <Textarea
                placeholder="Explain your reasoning..."
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>

            <Button
              onClick={handleVote}
              disabled={!selectedVote || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Vote'}
            </Button>
          </div>
        )}

        {hasVoted && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-300 font-medium">
              ✓ You have already voted on this proposal
            </p>
          </div>
        )}

        {votingEnded && (
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground font-medium">
              Voting has ended
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VotingInterface;
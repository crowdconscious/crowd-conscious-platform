import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Info, TrendingUp, Award, Activity } from 'lucide-react';
import MemberRoleIndicator from './MemberRoleIndicator';

interface VotingPowerDisplayProps {
  currentRole: 'founder' | 'moderator' | 'admin' | 'member' | 'brand_partner';
  votingPower: number;
  activityScore: number;
  contributionsCount: number;
  recentVotes: Array<{
    id: string;
    proposalTitle: string;
    vote: 'approve' | 'reject' | 'abstain';
    date: string;
  }>;
}

const VotingPowerDisplay: React.FC<VotingPowerDisplayProps> = ({
  currentRole,
  votingPower,
  activityScore,
  contributionsCount,
  recentVotes
}) => {
  const getNextRole = (role: string) => {
    const progression = {
      member: 'moderator',
      moderator: 'admin',
      admin: 'founder',
      founder: 'founder'
    };
    return progression[role as keyof typeof progression] || 'moderator';
  };

  const getRoleProgression = (role: string) => {
    const requirements = {
      member: { activity: 0, contributions: 0, power: 1 },
      moderator: { activity: 100, contributions: 5, power: 3 },
      admin: { activity: 250, contributions: 15, power: 5 },
      founder: { activity: 500, contributions: 50, power: 10 }
    };
    return requirements[role as keyof typeof requirements] || requirements.member;
  };

  const currentRequirements = getRoleProgression(currentRole);
  const nextRole = getNextRole(currentRole);
  const nextRequirements = getRoleProgression(nextRole);
  
  const activityProgress = nextRole !== currentRole 
    ? Math.min((activityScore / nextRequirements.activity) * 100, 100)
    : 100;
  
  const contributionProgress = nextRole !== currentRole
    ? Math.min((contributionsCount / nextRequirements.contributions) * 100, 100)
    : 100;

  const formatVoteValue = (vote: string) => {
    return vote === 'approve' ? '✓' : vote === 'reject' ? '✗' : '—';
  };

  const getVoteColor = (vote: string) => {
    return vote === 'approve' 
      ? 'text-green-600' 
      : vote === 'reject' 
      ? 'text-red-600' 
      : 'text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Your Community Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Current Role</p>
              <MemberRoleIndicator role={currentRole} />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{votingPower}</p>
              <p className="text-sm text-muted-foreground">Voting Power</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Activity Score</p>
              <p className="text-lg font-semibold">{activityScore}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Contributions</p>
              <p className="text-lg font-semibold">{contributionsCount}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voting Power Calculation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            How Voting Power Works
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm space-y-2">
            <p><strong>Base Power:</strong> Your role determines base voting power</p>
            <p><strong>Activity Bonus:</strong> Active participation increases power</p>
            <p><strong>Max Power:</strong> Each role has a maximum voting power cap</p>
          </div>
          
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>Member: 1-2 power</div>
              <div>Moderator: 2-5 power</div>
              <div>Admin: 5-10 power</div>
              <div>Founder: 10-20 power</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role Advancement */}
      {nextRole !== currentRole && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Next Role: <MemberRoleIndicator role={nextRole as any} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Activity Score</span>
                  <span>{activityScore} / {nextRequirements.activity}</span>
                </div>
                <Progress value={activityProgress} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Contributions</span>
                  <span>{contributionsCount} / {nextRequirements.contributions}</span>
                </div>
                <Progress value={contributionProgress} className="h-2" />
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Complete community activities and contribute to discussions to advance your role.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Voting History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Votes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentVotes.length > 0 ? (
            <div className="space-y-3">
              {recentVotes.map((vote) => (
                <div key={vote.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{vote.proposalTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(vote.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`${getVoteColor(vote.vote)} border-current`}
                  >
                    {formatVoteValue(vote.vote)}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No recent votes. Participate in community decisions to build your voting history.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VotingPowerDisplay;
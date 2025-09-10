import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Wallet, 
  TrendingUp, 
  Activity, 
  DollarSign, 
  Clock, 
  CheckCircle,
  Gift
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface MemberReward {
  id: string;
  total_earned: number;
  available_balance: number;
  pending_balance: number;
  lifetime_payouts: number;
  last_activity_at: string | null;
}

interface MemberActivity {
  id: string;
  activity_type: string;
  activity_description: string | null;
  points_earned: number;
  reward_amount: number;
  is_processed: boolean;
  created_at: string;
}

interface RewardTransaction {
  id: string;
  transaction_type: string;
  amount: number;
  status: string;
  description: string | null;
  created_at: string;
}

interface MemberRewardsDashboardProps {
  communityId: string;
}

const MemberRewardsDashboard: React.FC<MemberRewardsDashboardProps> = ({ communityId }) => {
  const [memberReward, setMemberReward] = useState<MemberReward | null>(null);
  const [activities, setActivities] = useState<MemberActivity[]>([]);
  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingPayout, setRequestingPayout] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user && communityId) {
      fetchMemberRewards();
      fetchMemberActivities();
      fetchRewardTransactions();
    }
  }, [user, communityId]);

  const fetchMemberRewards = async () => {
    try {
      const { data, error } = await supabase
        .from('member_rewards')
        .select('*')
        .eq('community_id', communityId)
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setMemberReward(data);
    } catch (error) {
      console.error('Error fetching member rewards:', error);
    }
  };

  const fetchMemberActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('member_activities')
        .select('*')
        .eq('community_id', communityId)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const fetchRewardTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('reward_transactions')
        .select('*')
        .eq('community_id', communityId)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    if (!memberReward || memberReward.available_balance < 25) {
      toast({
        title: 'Insufficient Balance',
        description: 'Minimum payout amount is $25.00.',
        variant: 'destructive'
      });
      return;
    }

    setRequestingPayout(true);
    try {
      const { error } = await supabase.functions.invoke('process-payout', {
        body: {
          community_id: communityId,
          amount: memberReward.available_balance
        }
      });

      if (error) throw error;

      toast({
        title: 'Payout Requested',
        description: 'Your payout request has been submitted and will be processed within 2-3 business days.'
      });

      // Refresh data
      fetchMemberRewards();
      fetchRewardTransactions();
    } catch (error: any) {
      toast({
        title: 'Payout Failed',
        description: error.message || 'Failed to process payout request',
        variant: 'destructive'
      });
    } finally {
      setRequestingPayout(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getActivityTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'validation_participation': 'Validation Participation',
      'accurate_validation': 'Accurate Validation',
      'leadership_action': 'Leadership Activity',
      'referral': 'Referral Bonus'
    };
    return labels[type] || type;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'validation_participation':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'accurate_validation':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'leadership_action':
        return <Activity className="h-4 w-4 text-purple-500" />;
      case 'referral':
        return <Gift className="h-4 w-4 text-orange-500" />;
      default:
        return <DollarSign className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse text-muted-foreground">Loading your rewards...</div>
        </CardContent>
      </Card>
    );
  }

  const totalEarned = memberReward?.total_earned || 0;
  const availableBalance = memberReward?.available_balance || 0;
  const pendingBalance = memberReward?.pending_balance || 0;
  const lifetimePayouts = memberReward?.lifetime_payouts || 0;

  return (
    <div className="space-y-6">
      {/* Rewards Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            My Rewards
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Balance Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(availableBalance)}
              </div>
              <div className="text-sm text-muted-foreground">Available</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {formatCurrency(pendingBalance)}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatCurrency(totalEarned)}
              </div>
              <div className="text-sm text-muted-foreground">Total Earned</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatCurrency(lifetimePayouts)}
              </div>
              <div className="text-sm text-muted-foreground">Paid Out</div>
            </div>
          </div>

          {/* Payout Button */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <div className="font-medium">Request Payout</div>
              <div className="text-sm text-muted-foreground">
                Minimum payout: $25.00 • Processing time: 2-3 business days
              </div>
            </div>
            <Button
              onClick={handleRequestPayout}
              disabled={availableBalance < 25 || requestingPayout}
              className="flex items-center gap-2"
            >
              <DollarSign className="h-4 w-4" />
              {requestingPayout ? 'Processing...' : 'Request Payout'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="text-center py-6">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No activities yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Participate in community activities to earn rewards
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getActivityIcon(activity.activity_type)}
                    <div>
                      <div className="font-medium">{getActivityTypeLabel(activity.activity_type)}</div>
                      {activity.activity_description && (
                        <div className="text-sm text-muted-foreground">
                          {activity.activity_description}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        {new Date(activity.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-green-600">
                      +{formatCurrency(activity.reward_amount)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {activity.points_earned} points
                    </div>
                    <Badge variant={activity.is_processed ? 'default' : 'secondary'} className="text-xs">
                      {activity.is_processed ? 'Processed' : 'Pending'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-6">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <div className="font-medium capitalize">
                      {transaction.transaction_type.replace('_', ' ')}
                    </div>
                    {transaction.description && (
                      <div className="text-sm text-muted-foreground">
                        {transaction.description}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-medium ${
                      transaction.transaction_type === 'earning' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.transaction_type === 'earning' ? '+' : '-'}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </div>
                    <Badge 
                      variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MemberRewardsDashboard;
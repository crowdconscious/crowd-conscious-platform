import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Coins, TrendingUp, Users, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface RewardPool {
  id: string;
  total_pool_amount: number;
  available_amount: number;
  pending_amount: number;
  distributed_amount: number;
  last_distribution_at: string | null;
}

interface BrandPartnership {
  id: string;
  brand_name: string;
  revenue_amount: number;
  community_share: number;
  payment_status: string;
  created_at: string;
}

interface RewardPoolDisplayProps {
  communityId: string;
}

const RewardPoolDisplay: React.FC<RewardPoolDisplayProps> = ({ communityId }) => {
  const [rewardPool, setRewardPool] = useState<RewardPool | null>(null);
  const [partnerships, setPartnerships] = useState<BrandPartnership[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user && communityId) {
      fetchRewardPoolData();
      fetchBrandPartnerships();
    }
  }, [user, communityId]);

  const fetchRewardPoolData = async () => {
    try {
      const { data, error } = await supabase
        .from('community_reward_pools')
        .select('*')
        .eq('community_id', communityId)
        .maybeSingle();

      if (error) throw error;
      setRewardPool(data);
    } catch (error) {
      console.error('Error fetching reward pool:', error);
    }
  };

  const fetchBrandPartnerships = async () => {
    try {
      const { data, error } = await supabase
        .from('brand_partnerships')
        .select('*')
        .eq('community_id', communityId)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setPartnerships(data || []);
    } catch (error) {
      console.error('Error fetching partnerships:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse text-muted-foreground">Loading reward pool...</div>
        </CardContent>
      </Card>
    );
  }

  const totalPoolAmount = rewardPool?.total_pool_amount || 0;
  const availableAmount = rewardPool?.available_amount || 0;
  const pendingAmount = rewardPool?.pending_amount || 0;
  const distributedAmount = rewardPool?.distributed_amount || 0;

  const availablePercentage = totalPoolAmount > 0 ? (availableAmount / totalPoolAmount) * 100 : 0;
  const pendingPercentage = totalPoolAmount > 0 ? (pendingAmount / totalPoolAmount) * 100 : 0;
  const distributedPercentage = totalPoolAmount > 0 ? (distributedAmount / totalPoolAmount) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Main Reward Pool Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-primary" />
            Community Reward Pool
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Total Pool Amount */}
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">
              {formatCurrency(totalPoolAmount)}
            </div>
            <p className="text-muted-foreground">Total Pool Value</p>
          </div>

          {/* Pool Distribution */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Available</span>
              </div>
              <div className="text-right">
                <div className="font-medium">{formatCurrency(availableAmount)}</div>
                <div className="text-xs text-muted-foreground">{availablePercentage.toFixed(1)}%</div>
              </div>
            </div>
            <Progress value={availablePercentage} className="h-2" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Pending Distribution</span>
              </div>
              <div className="text-right">
                <div className="font-medium">{formatCurrency(pendingAmount)}</div>
                <div className="text-xs text-muted-foreground">{pendingPercentage.toFixed(1)}%</div>
              </div>
            </div>
            <Progress value={pendingPercentage} className="h-2" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">Already Distributed</span>
              </div>
              <div className="text-right">
                <div className="font-medium">{formatCurrency(distributedAmount)}</div>
                <div className="text-xs text-muted-foreground">{distributedPercentage.toFixed(1)}%</div>
              </div>
            </div>
            <Progress value={distributedPercentage} className="h-2" />
          </div>

          {/* Last Distribution */}
          {rewardPool?.last_distribution_at && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                Last distribution: {new Date(rewardPool.last_distribution_at).toLocaleDateString()}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Brand Partnerships */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Recent Brand Partnerships
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partnerships.length === 0 ? (
            <div className="text-center py-6">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No partnerships yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Brand partnerships will contribute to the community reward pool
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {partnerships.map((partnership) => (
                <div key={partnership.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <div className="font-medium">{partnership.brand_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(partnership.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {formatCurrency(partnership.community_share)}
                    </div>
                    <Badge 
                      variant={partnership.payment_status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {partnership.payment_status}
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

export default RewardPoolDisplay;
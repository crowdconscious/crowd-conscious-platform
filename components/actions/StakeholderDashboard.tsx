import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Users, Trophy, Clock, CheckCircle, XCircle, Calendar, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import ValidationCard from './ValidationCard';

interface PendingAction {
  id: string;
  type: string;
  title: string;
  description: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  required_validations: number;
  current_validations: number;
  impact_metrics: any;
  created_at: string;
  creator: {
    full_name: string;
  };
}

interface StakeholderStats {
  votingPower: number;
  contributionsCount: number;
  totalValidations: number;
  communityRole: string;
}

const StakeholderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [pendingActions, setPendingActions] = useState<PendingAction[]>([]);
  const [stats, setStats] = useState<StakeholderStats>({
    votingPower: 1,
    contributionsCount: 0,
    totalValidations: 0,
    communityRole: 'validator'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchPendingActions();
      fetchStakeholderStats();
      
      // Set up real-time subscription for action updates
      const actionsSubscription = supabase
        .channel('actions-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'actions'
        }, () => {
          fetchPendingActions();
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'action_validations'
        }, () => {
          fetchPendingActions();
          fetchStakeholderStats();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(actionsSubscription);
      };
    }
  }, [user]);

  const fetchPendingActions = async () => {
    if (!user?.id) return;
    
    try {
      // Get communities where user is a stakeholder
      const { data: stakeholderCommunities } = await supabase
        .from('community_stakeholders')
        .select('community_id')
        .eq('user_id', user.id);

      if (!stakeholderCommunities?.length) {
        setPendingActions([]);
        return;
      }

      const communityIds = stakeholderCommunities.map(s => s.community_id);

      // Get actions needing validation from those communities
      const { data: actions, error } = await supabase
        .from('actions')
        .select(`
          *,
          creator:profiles!actions_created_by_fkey(full_name)
        `)
        .in('community_id', communityIds)
        .eq('status', 'proposed')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter out actions user has already validated
      const actionsWithValidations = await Promise.all(
        (actions || []).map(async (action) => {
          const { data: existingValidation } = await supabase
            .from('action_validations')
            .select('id')
            .eq('action_id', action.id)
            .eq('validator_id', user.id)
            .single();

          return existingValidation ? null : action;
        })
      );

      setPendingActions(actionsWithValidations.filter(Boolean) as PendingAction[]);
    } catch (error: any) {
      console.error('Error fetching pending actions:', error);
      toast.error('Failed to load pending actions');
    } finally {
      setLoading(false);
    }
  };

  const fetchStakeholderStats = async () => {
    if (!user?.id) return;
    
    try {
      // Get total validations by user
      const { count: validationsCount } = await supabase
        .from('action_validations')
        .select('*', { count: 'exact' })
        .eq('validator_id', user.id);

      // Get stakeholder role and community count
      const { data: stakeholderData } = await supabase
        .from('community_stakeholders')
        .select('role, community_id')
        .eq('user_id', user.id);

      // Calculate voting power based on contributions and role
      const contributionsCount = stakeholderData?.length || 0;
      const hasAdminRole = stakeholderData?.some(s => s.role === 'admin' || s.role === 'founder');
      const votingPower = hasAdminRole ? contributionsCount + 2 : contributionsCount + 1;

      setStats({
        votingPower: Math.max(1, votingPower),
        contributionsCount,
        totalValidations: validationsCount || 0,
        communityRole: hasAdminRole ? 'admin' : 'validator'
      });
    } catch (error: any) {
      console.error('Error fetching stakeholder stats:', error);
    }
  };

  const handleValidate = async (actionId: string, vote: 'approve' | 'reject', comment?: string) => {
    if (!user?.id) return;
    
    try {
      const { error } = await supabase
        .from('action_validations')
        .insert({
          action_id: actionId,
          validator_id: user.id,
          vote,
          comment: comment || null
        });

      if (error) throw error;

      // Update action validation count
      const { data: currentAction } = await supabase
        .from('actions')
        .select('current_validations')
        .eq('id', actionId)
        .single();

      if (currentAction) {
        const { error: updateError } = await supabase
          .from('actions')
          .update({ 
            current_validations: (currentAction.current_validations || 0) + 1 
          })
          .eq('id', actionId);

        if (updateError) console.error('Error updating validation count:', updateError);
      }

      toast.success(`Action ${vote === 'approve' ? 'approved' : 'rejected'} successfully`);
      fetchPendingActions();
      fetchStakeholderStats();
    } catch (error: any) {
      console.error('Error validating action:', error);
      toast.error('Failed to submit validation');
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'event': return Calendar;
      case 'challenge': return Trophy;
      case 'poll': return Target;
      case 'initiative': return Target;
      default: return Target;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Trophy className="text-primary" size={16} />
              Your Voting Power
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-primary">{stats.votingPower}</span>
              <Badge variant={stats.communityRole === 'admin' ? 'default' : 'secondary'}>
                {stats.communityRole}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Based on {stats.contributionsCount} community contributions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="text-green-500" size={16} />
              Total Validations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalValidations}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Actions reviewed by you
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="text-orange-500" size={16} />
              Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingActions.length}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Awaiting your review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Validations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Pending Validations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingActions.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">All Caught Up!</h3>
              <p className="text-muted-foreground">
                No actions are currently pending your validation. Great work keeping the community active!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingActions.map(action => (
                <ValidationCard
                  key={action.id}
                  action={action}
                  onValidate={handleValidate}
                  userVotingPower={stats.votingPower}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StakeholderDashboard;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Calendar, 
  Trophy, 
  BarChart, 
  Target, 
  Clock, 
  CheckCircle,
  Users,
  MapPin,
  TrendingUp,
  Filter
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import CreateActionForm from './CreateActionForm';
import StakeholderDashboard from './StakeholderDashboard';

interface Action {
  id: string;
  type: string;
  title: string;
  description: string | null;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: string;
  required_validations: number;
  current_validations: number | null;
  impact_metrics: any;
  created_at: string | null;
  created_by: string;
  creator: {
    full_name: string;
  };
}

interface ActionsBoardProps {
  communityId: string;
}

const ActionsBoard: React.FC<ActionsBoardProps> = ({ communityId }) => {
  const { user } = useAuth();
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isStakeholder, setIsStakeholder] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchActions();
    checkStakeholderStatus();

    // Set up real-time subscription
    const actionsSubscription = supabase
      .channel('community-actions')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'actions',
        filter: `community_id=eq.${communityId}`
      }, () => {
        fetchActions();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'action_validations'
      }, () => {
        fetchActions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(actionsSubscription);
    };
  }, [communityId, user]);

  const fetchActions = async () => {
    try {
      const { data, error } = await supabase
        .from('actions')
        .select(`
          *,
          creator:profiles!actions_created_by_fkey(full_name)
        `)
        .eq('community_id', communityId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setActions((data as any) || []);
    } catch (error: any) {
      console.error('Error fetching actions:', error);
      toast.error('Failed to load actions');
    } finally {
      setLoading(false);
    }
  };

  const checkStakeholderStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('community_stakeholders')
        .select('id')
        .eq('user_id', user.id)
        .eq('community_id', communityId)
        .single();

      setIsStakeholder(!!data);
    } catch (error) {
      setIsStakeholder(false);
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'event': return Calendar;
      case 'challenge': return Trophy;
      case 'poll': return BarChart;
      case 'initiative': return Target;
      default: return Target;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'proposed': return 'bg-yellow-100 text-yellow-800';
      case 'validated': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'event': return 'bg-blue-100 text-blue-800';
      case 'challenge': return 'bg-orange-100 text-orange-800';
      case 'poll': return 'bg-purple-100 text-purple-800';
      case 'initiative': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800';
    }
  };

  const filteredActions = actions.filter(action => {
    switch (activeTab) {
      case 'proposed':
        return action.status === 'proposed';
      case 'active':
        return action.status === 'validated' || action.status === 'active';
      case 'completed':
        return action.status === 'completed';
      case 'my-actions':
        return action.created_by === user?.id;
      default:
        return true;
    }
  });

  if (showCreateForm) {
    return (
      <CreateActionForm
        communityId={communityId}
        onSuccess={() => {
          setShowCreateForm(false);
          fetchActions();
        }}
        onCancel={() => setShowCreateForm(false)}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                  <div className="h-2 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Community Actions</h2>
          <p className="text-muted-foreground">Initiatives and activities that drive community impact</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isStakeholder && (
            <Button
              variant="outline"
              onClick={() => setActiveTab(activeTab === 'stakeholder' ? 'all' : 'stakeholder')}
              className="flex items-center gap-2"
            >
              <Users size={16} />
              Stakeholder View
            </Button>
          )}
          <Button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2"
          >
            <Plus size={16} />
            Create Action
          </Button>
        </div>
      </div>

      {/* Stakeholder Dashboard */}
      {isStakeholder && activeTab === 'stakeholder' && (
        <StakeholderDashboard />
      )}

      {/* Actions List */}
      {activeTab !== 'stakeholder' && (
        <>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All Actions</TabsTrigger>
              <TabsTrigger value="proposed">Proposed</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="my-actions">My Actions</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-6 mt-6">
              {filteredActions.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <Target size={48} className="text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Actions Found</h3>
                    <p className="text-muted-foreground mb-6 max-w-md">
                      {activeTab === 'my-actions' 
                        ? "You haven't created any actions yet. Start an initiative to make a difference in your community."
                        : "No actions match your current filter. Try a different tab or create the first action."
                      }
                    </p>
                    <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
                      <Plus size={16} />
                      Create First Action
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredActions.map(action => {
                    const ActionIcon = getActionIcon(action.type);
                    const validationProgress = ((action.current_validations || 0) / action.required_validations) * 100;
                    
                    return (
                      <Card key={action.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-full">
                                <ActionIcon size={18} className="text-primary" />
                              </div>
                              <div className="flex-1">
                                <CardTitle className="text-base line-clamp-2">{action.title}</CardTitle>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge className={getTypeColor(action.type)} variant="secondary">
                                    {action.type}
                                  </Badge>
                                  <Badge className={getStatusColor(action.status)} variant="secondary">
                                    {action.status}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3">
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {action.description || 'No description provided'}
                          </p>

                          {/* Event Details */}
                          {action.type === 'event' && (action.start_date || action.location) && (
                            <div className="space-y-1">
                              {action.start_date && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Calendar size={12} />
                                  <span>
                                    {action.end_date 
                                      ? `${format(new Date(action.start_date), 'MMM d')} - ${format(new Date(action.end_date), 'MMM d')}`
                                      : format(new Date(action.start_date), 'MMM d, yyyy')
                                    }
                                  </span>
                                </div>
                              )}
                              {action.location && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <MapPin size={12} />
                                  <span>{action.location}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Impact Metrics Preview */}
                          {action.impact_metrics && Array.isArray(action.impact_metrics) && action.impact_metrics.length > 0 && (
                            <div className="flex items-center gap-2 text-xs">
                              <TrendingUp size={12} className="text-primary" />
                              <span className="text-muted-foreground">
                                {action.impact_metrics.length} impact metric{action.impact_metrics.length !== 1 ? 's' : ''} defined
                              </span>
                            </div>
                          )}

                          {/* Validation Progress */}
                          {action.status === 'proposed' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Validation Progress</span>
                                <span className="font-medium">
                                  {action.current_validations}/{action.required_validations}
                                </span>
                              </div>
                              <Progress value={validationProgress} className="h-1.5" />
                            </div>
                          )}

                          {/* Creator & Date */}
                          <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                            <span>By {action.creator?.full_name || 'Unknown'}</span>
                            <span>{action.created_at ? format(new Date(action.created_at), 'MMM d') : 'Unknown'}</span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default ActionsBoard;
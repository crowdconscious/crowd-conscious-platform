import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Plus, Target, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CommunityNeed {
  id: string;
  title: string;
  description: string | null;
  funding_goal: number | null;
  current_funding: number | null;
  impact_metrics: any;
  status: string | null;
  created_at: string | null;
}

interface CommunityNeedsBoardProps {
  communityId: string;
}

const CommunityNeedsBoard: React.FC<CommunityNeedsBoardProps> = ({ communityId }) => {
  const [needs, setNeeds] = useState<CommunityNeed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNeeds();
  }, [communityId]);

  const fetchNeeds = async () => {
    try {
      const { data, error } = await supabase
        .from('community_needs')
        .select('*')
        .eq('community_id', communityId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNeeds(data || []);
    } catch (error: any) {
      console.error('Error fetching community needs:', error);
      toast.error('Failed to load community needs');
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (current: number, goal: number) => {
    return goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'funded': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Community Needs</h2>
          <p className="text-muted-foreground">Support initiatives that make a difference</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus size={16} />
          Add Need
        </Button>
      </div>

      {needs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Target size={48} className="text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Funding Needs Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              This community hasn't posted any funding needs. Be the first to create an initiative that makes a difference.
            </p>
            <Button className="flex items-center gap-2">
              <Plus size={16} />
              Create First Need
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {needs.map(need => {
            const progress = calculateProgress(need.current_funding || 0, need.funding_goal || 0);
            const remainingAmount = Math.max((need.funding_goal || 0) - (need.current_funding || 0), 0);
            
            return (
              <Card key={need.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2">{need.title}</CardTitle>
                    <Badge className={getStatusColor(need.status || 'pending')}>
                      {need.status || 'pending'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {need.description || 'No description provided'}
                  </p>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Funding Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{progress.toFixed(1)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <div className="flex items-center justify-between text-sm">
                       <span className="font-medium text-green-600">
                         ${(need.current_funding || 0).toLocaleString()} raised
                       </span>
                       <span className="text-muted-foreground">
                         of ${(need.funding_goal || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Impact Metrics Preview */}
                  {need.impact_metrics && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={14} className="text-primary" />
                        <span className="text-sm font-medium">Expected Impact</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Impact metrics will be tracked and reported
                      </p>
                    </div>
                  )}

                  {/* Action Button */}
                  <Button 
                    className="w-full flex items-center gap-2" 
                    variant={need.status === 'funded' ? 'outline' : 'default'}
                    disabled={need.status === 'completed'}
                  >
                    {need.status === 'completed' ? (
                      'Completed'
                    ) : need.status === 'funded' ? (
                      'View Details'
                    ) : (
                      <>
                        <DollarSign size={16} />
                        Sponsor This Need
                      </>
                    )}
                  </Button>

                  {/* Remaining Amount */}
                  {remainingAmount > 0 && need.status === 'active' && (
                    <div className="text-center text-sm text-muted-foreground">
                      ${remainingAmount.toLocaleString()} still needed
                    </div>
                  )}

                  {/* Creation Date */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar size={12} />
                    <span>Created {need.created_at ? new Date(need.created_at).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommunityNeedsBoard;
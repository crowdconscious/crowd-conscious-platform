import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Calendar, 
  Trophy, 
  Target, 
  BarChart, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle,
  User,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';

interface ValidationAction {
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

interface ValidationCardProps {
  action: ValidationAction;
  onValidate: (actionId: string, vote: 'approve' | 'reject', comment?: string) => void;
  userVotingPower: number;
}

const ValidationCard: React.FC<ValidationCardProps> = ({ action, onValidate, userVotingPower }) => {
  const [comment, setComment] = useState('');
  const [showComment, setShowComment] = useState(false);
  const [validating, setValidating] = useState<'approve' | 'reject' | null>(null);

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'event': return Calendar;
      case 'challenge': return Trophy;
      case 'poll': return BarChart;
      case 'initiative': return Target;
      default: return Target;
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

  const handleValidate = async (vote: 'approve' | 'reject') => {
    setValidating(vote);
    try {
      await onValidate(action.id, vote, comment.trim() || undefined);
    } catch (error) {
      console.error('Validation error:', error);
    } finally {
      setValidating(null);
      setComment('');
      setShowComment(false);
    }
  };

  const validationProgress = (action.current_validations / action.required_validations) * 100;
  const ActionIcon = getActionIcon(action.type);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <ActionIcon size={20} className="text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{action.title}</CardTitle>
              <div className="flex items-center gap-3 mt-1">
                <Badge className={getTypeColor(action.type)}>
                  {action.type}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User size={12} />
                  {action.creator?.full_name || 'Unknown'}
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock size={12} />
                  {format(new Date(action.created_at), 'MMM d, yyyy')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        <p className="text-muted-foreground">{action.description}</p>

        {/* Event Details */}
        {action.type === 'event' && (
          <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
            {action.start_date && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar size={14} />
                <span>
                  {action.end_date 
                    ? `${format(new Date(action.start_date), 'MMM d')} - ${format(new Date(action.end_date), 'MMM d, yyyy')}`
                    : format(new Date(action.start_date), 'MMM d, yyyy')
                  }
                </span>
              </div>
            )}
            {action.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin size={14} />
                <span>{action.location}</span>
              </div>
            )}
          </div>
        )}

        {/* Impact Metrics */}
        {action.impact_metrics && Array.isArray(action.impact_metrics) && action.impact_metrics.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp size={14} />
              Expected Impact
            </div>
            <div className="grid grid-cols-2 gap-2">
              {action.impact_metrics.slice(0, 4).map((metric: any, index: number) => (
                <div key={index} className="p-2 bg-muted/50 rounded text-sm">
                  <div className="font-medium">{metric.name}</div>
                  <div className="text-muted-foreground">
                    {metric.target?.toLocaleString()} {metric.unit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Validation Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Validation Progress</span>
            <span className="text-muted-foreground">
              {action.current_validations} of {action.required_validations} required
            </span>
          </div>
          <Progress value={validationProgress} className="h-2" />
        </div>

        {/* Comment Section */}
        {showComment && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MessageSquare size={14} />
              Add Comment (Optional)
            </div>
            <Textarea
              placeholder="Add your thoughts or feedback..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[80px]"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">
              {comment.length}/500 characters
            </p>
          </div>
        )}

        {/* Validation Actions */}
        <div className="flex items-center gap-3 pt-4 border-t">
          {!showComment && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowComment(true)}
              className="flex items-center gap-2"
            >
              <MessageSquare size={14} />
              Add Comment
            </Button>
          )}
          
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="outline"
              onClick={() => handleValidate('reject')}
              disabled={!!validating}
              className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <XCircle size={16} />
              {validating === 'reject' ? 'Rejecting...' : 'Reject'}
            </Button>
            
            <Button
              onClick={() => handleValidate('approve')}
              disabled={!!validating}
              className="flex items-center gap-2"
            >
              <CheckCircle size={16} />
              {validating === 'approve' ? 'Approving...' : 'Approve'}
            </Button>
          </div>
        </div>

        {/* Voting Power Display */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <span>Your vote counts as {userVotingPower} validation{userVotingPower !== 1 ? 's' : ''}</span>
          <span>
            {action.required_validations - action.current_validations} more needed
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default ValidationCard;
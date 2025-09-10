import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Users, Calendar, Award, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  type: 'community' | 'event' | 'certification' | 'poll' | 'comment';
  title: string;
  description: string;
  timestamp: string;
  metadata?: any;
}

interface ModernRecentActivityProps {
  activities: Activity[];
  isLoading?: boolean;
}

const ModernRecentActivity: React.FC<ModernRecentActivityProps> = ({
  activities = [],
  isLoading = false
}) => {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'community':
        return Users;
      case 'event':
        return Calendar;
      case 'certification':
        return Award;
      case 'poll':
        return MessageCircle;
      default:
        return Clock;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'community':
        return 'bg-blue-500';
      case 'event':
        return 'bg-green-500';
      case 'certification':
        return 'bg-yellow-500';
      case 'poll':
        return 'bg-purple-500';
      default:
        return 'bg-gray-50 dark:bg-gray-8000';
    }
  };

  const formatRelativeTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return 'recently';
    }
  };

  if (isLoading) {
    return (
      <Card className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg animate-stagger-3">
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg animate-stagger-3">
        <CardHeader>
          <CardTitle className="flex items-center text-foreground">
            <Clock className="w-5 h-5 mr-2 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full backdrop-blur-sm bg-white/5 flex items-center justify-center">
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-medium text-foreground">Start your journey</h3>
              <p className="text-sm text-muted-foreground/70 max-w-sm mx-auto leading-relaxed">
                Join communities, attend events, and participate in discussions to see your activity here.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg animate-stagger-3">
      <CardHeader>
        <CardTitle className="flex items-center text-foreground">
          <Clock className="w-5 h-5 mr-2 text-primary" />
          Recent Activity
        </CardTitle>
        <p className="text-sm text-muted-foreground/70">
          Your latest community interactions
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.slice(0, 5).map((activity, index) => {
            const Icon = getActivityIcon(activity.type);
            const colorClass = getActivityColor(activity.type);
            
            return (
              <div
                key={activity.id}
                className="flex items-start space-x-4 p-4 rounded-lg backdrop-blur-sm bg-white/5 hover:bg-white/10 transition-all duration-200 border border-white/5"
              >
                <div className={`p-2 rounded-lg ${colorClass} bg-opacity-20 flex-shrink-0`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                
                <div className="flex-1 min-w-0 space-y-1">
                  <h4 className="font-medium text-foreground text-sm leading-tight">
                    {activity.title}
                  </h4>
                  <p className="text-xs text-muted-foreground/70 leading-relaxed">
                    {activity.description}
                  </p>
                  <p className="text-xs text-primary">
                    {formatRelativeTime(activity.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
          
          {activities.length > 5 && (
            <div className="text-center pt-2">
              <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                View all activity ({activities.length})
              </button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ModernRecentActivity;
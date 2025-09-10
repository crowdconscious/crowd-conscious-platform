
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Building, Award, Calendar, Users } from 'lucide-react';
import { useRecentActivity } from '@/hooks/useRecentActivity';
import { useIsMobile } from '@/hooks/use-mobile';

const RecentActivitySection = () => {
  const { data: recentActivity = [], isLoading } = useRecentActivity();
  const isMobile = useIsMobile();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'business_application':
        return Building;
      case 'certification_awarded':
        return Award;
      case 'event_created':
        return Calendar;
      case 'user_joined':
        return Users;
      default:
        return TrendingUp;
    }
  };

  const formatTimeAgo = (timeString: string) => {
    const now = new Date();
    const activityTime = new Date(timeString);
    const diffInHours = Math.floor((now.getTime() - activityTime.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - activityTime.getTime()) / (1000 * 60));
      return diffInMinutes < 1 ? 'Just now' : `${diffInMinutes} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-white text-lg sm:text-xl">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader className="pb-3 sm:pb-6">
        <CardTitle className="text-white text-lg sm:text-xl">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {recentActivity && recentActivity.length > 0 ? (
          <div className="space-y-3 sm:space-y-4">
            {recentActivity.slice(0, isMobile ? 3 : 5).map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex items-center p-3 sm:p-4 bg-gray-700 rounded-lg">
                  <div className="p-2 bg-gray-600 rounded-lg mr-3 sm:mr-4 flex-shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-medium text-sm sm:text-base truncate">{activity.title}</p>
                    <p className="text-gray-400 text-xs sm:text-sm">{activity.description}</p>
                  </div>
                  <span className="text-gray-500 text-xs flex-shrink-0">
                    {formatTimeAgo(activity.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8 text-sm sm:text-base">No recent activity</p>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivitySection;

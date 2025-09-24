import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Award, Users, Calendar, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Activity {
  id: string;
  type: 'validation' | 'achievement' | 'discussion' | 'event';
  title: string;
  description: string;
  communityName: string;
  communityId: string;
  timestamp: string;
  points?: number;
  participants?: number;
}

interface CommunityActivityProps {
  activities: Activity[];
}

const CommunityActivity: React.FC<CommunityActivityProps> = ({ activities }) => {
  const router = useRouter();

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'validation':
        return <Award className="w-4 h-4" />;
      case 'achievement':
        return <Award className="w-4 h-4" />;
      case 'discussion':
        return <MessageCircle className="w-4 h-4" />;
      case 'event':
        return <Calendar className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'validation':
        return 'text-yellow-400';
      case 'achievement':
        return 'text-green-400';
      case 'discussion':
        return 'text-blue-400';
      case 'event':
        return 'text-purple-400';
    }
  };

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <MessageCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-300 mb-2">No recent activity</h3>
        <p className="text-gray-400 mb-4">
          Join communities to see their latest updates and activities
        </p>
        <Button 
          onClick={() => router.push('/certifications')}
          className="bg-teal-600 hover:bg-teal-700"
        >
          Find Communities
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-teal-500 transition-colors"
        >
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded-full bg-gray-600 ${getActivityColor(activity.type)}`}>
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">{activity.title}</h4>
                  <p className="text-gray-300 text-sm mt-1">
                    {activity.description}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-teal-400 text-xs">
                      {activity.communityName}
                    </span>
                    <span className="text-gray-400 text-xs">
                      {activity.timestamp}
                    </span>
                    {activity.points && (
                      <Badge variant="secondary" className="bg-green-600 text-white text-xs">
                        +{activity.points} points
                      </Badge>
                    )}
                    {activity.participants && (
                      <span className="text-gray-400 text-xs flex items-center">
                        <Users className="w-3 h-3 mr-1" />
                        {activity.participants} participants
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push(`/certifications/${activity.communityId}`)}
                  className="bg-transparent border-gray-600 hover:bg-gray-600 text-gray-300 hover:text-white"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {activities.length > 5 && (
        <div className="text-center pt-2">
          <Button
            variant="ghost"
            onClick={() => router.push('/?tab=community')}
            className="text-teal-400 hover:text-teal-300"
          >
            View all activity →
          </Button>
        </div>
      )}
    </div>
  );
};

export default CommunityActivity;
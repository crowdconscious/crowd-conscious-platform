import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Users, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Community {
  id: string;
  name: string;
  description?: string | null;
  icon_url?: string | null;
  memberCount: number;
  lastActivity?: string;
  status: 'active' | 'completed' | 'pending';
}

interface MyCommunitiesProps {
  communities: Community[];
}

const MyCommunities: React.FC<MyCommunitiesProps> = ({ communities }) => {
  const router = useRouter();

  if (communities.length === 0) {
    return (
      <div className="text-center py-8">
        <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-300 mb-2">No communities yet</h3>
        <p className="text-gray-400 mb-4">
          Join communities to start making an impact together
        </p>
        <Button 
          onClick={() => router.push('/certifications')}
          className="bg-teal-600 hover:bg-teal-700"
        >
          Explore Communities
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {communities.map((community) => (
        <div
          key={community.id}
          className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-teal-500 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              {community.icon_url ? (
                <img 
                  src={community.icon_url} 
                  alt={`${community.name} icon`}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
              )}
              <div className="flex-1">
                <h4 className="text-white font-medium">{community.name}</h4>
                {community.description && (
                  <p className="text-gray-300 text-sm mt-1 line-clamp-2">
                    {community.description}
                  </p>
                )}
                <div className="flex items-center space-x-4 mt-2">
                  <span className="text-gray-400 text-xs flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {community.memberCount} members
                  </span>
                  {community.lastActivity && (
                    <span className="text-gray-400 text-xs flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {community.lastActivity}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge 
                variant={community.status === 'active' ? 'default' : 'secondary'}
                className={
                  community.status === 'active' 
                    ? 'bg-green-600 text-white' 
                    : community.status === 'completed'
                    ? 'bg-blue-600 text-white'
                    : 'bg-yellow-600 text-white'
                }
              >
                {community.status}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push('/certifications/${community.id}')}
                className="bg-transparent border-gray-600 hover:bg-gray-600 text-gray-300 hover:text-white"
              >
                <Eye className="w-3 h-3 mr-1" />
                View
              </Button>
            </div>
          </div>
        </div>
      ))}
      
      {communities.length > 3 && (
        <div className="text-center pt-2">
          <Button
            variant="ghost"
            onClick={() => router.push('/certifications')}
            className="text-teal-400 hover:text-teal-300"
          >
            View all communities →
          </Button>
        </div>
      )}
    </div>
  );
};

export default MyCommunities;
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, MapPin, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface RecommendedCommunity {
  id: string;
  name: string;
  description?: string;
  icon_url?: string;
  memberCount: number;
  location?: string;
  category: string;
  matchReason: string;
}

interface RecommendedCommunitiesProps {
  communities: RecommendedCommunity[];
}

const RecommendedCommunities: React.FC<RecommendedCommunitiesProps> = ({ communities }) => {
  const router = useRouter();

  if (communities.length === 0) {
    return (
      <div className="text-center py-8">
        <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-300 mb-2">No recommendations yet</h3>
        <p className="text-gray-400 mb-4">
          Complete your profile to get personalized community recommendations
        </p>
        <Button 
          onClick={() => router.push('/profile')}
          className="bg-teal-600 hover:bg-teal-700"
        >
          Update Profile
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
                <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-white font-medium">{community.name}</h4>
                  <Badge variant="secondary" className="bg-teal-600 text-white text-xs">
                    {community.category}
                  </Badge>
                </div>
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
                  {community.location && (
                    <span className="text-gray-400 text-xs flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {community.location}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <span className="text-teal-400 text-xs">
                    💡 {community.matchReason}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <Button
                size="sm"
                onClick={() => router.push('/certifications/${community.id}')}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                <Plus className="w-3 h-3 mr-1" />
                Join
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push('/certifications/${community.id}')}
                className="bg-transparent border-gray-600 hover:bg-gray-600 text-gray-300 hover:text-white"
              >
                View Details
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
            View more recommendations →
          </Button>
        </div>
      )}
    </div>
  );
};

export default RecommendedCommunities;
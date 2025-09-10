
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Users, Trophy, MapPin } from 'lucide-react';
import { useChallenges } from '@/hooks/useChallenges';
import { format } from 'date-fns';
import ShareableLinkButton from './ShareableLinkButton';

const ChallengesList: React.FC = () => {
  const { challenges, isLoading, joinChallenge } = useChallenges();
  
  // Filter out expired challenges
  const activeChallenges = challenges.filter(challenge => 
    new Date(challenge.end_date) > new Date()
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="h-6 bg-gray-600 rounded mb-4"></div>
              <div className="h-4 bg-gray-600 rounded mb-2"></div>
              <div className="h-4 bg-gray-600 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (activeChallenges.length === 0) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-8 text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-white mb-2">No Active Challenges</h3>
          <p className="text-gray-300">Be the first to create a challenge for the community!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {activeChallenges.map((challenge) => (
        <Card key={challenge.id} className="bg-gray-800 border-gray-700 hover:shadow-lg transition-shadow hover:border-green-500">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg font-bold text-white mb-2">
                  {challenge.title}
                </CardTitle>
                <div className="flex items-center text-sm text-gray-300 space-x-4">
                  <div className="flex items-center">
                    <Calendar size={14} className="mr-1 text-green-400" />
                    <span>Ends {format(new Date(challenge.end_date), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center">
                    <Users size={14} className="mr-1 text-blue-400" />
                    <span>{challenge.current_participants} joined</span>
                  </div>
                </div>
              </div>
              
              {/* Share Button */}
              <ShareableLinkButton 
                contentType="challenge" 
                contentId={challenge.id}
                buttonVariant="outline"
                buttonSize="sm"
              />
            </div>
          </CardHeader>
          <CardContent>
            {challenge.description && (
              <p className="text-gray-200 mb-4">{challenge.description}</p>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">
                {challenge.max_participants && (
                  <span>{challenge.current_participants}/{challenge.max_participants} participants</span>
                )}
              </span>
              <Button
                variant={challenge.user_participating ? "outline" : "default"}
                size="sm"
                onClick={() => joinChallenge(challenge.id, !!challenge.user_participating)}
                className={challenge.user_participating ? 
                  "border-green-500 text-green-400 hover:bg-green-500 hover:text-white" : 
                  "bg-green-600 hover:bg-green-700 text-white"
                }
              >
                {challenge.user_participating ? 'Leave Challenge' : 'Join Challenge'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ChallengesList;

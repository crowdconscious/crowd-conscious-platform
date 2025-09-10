
import React, { useState } from 'react';
import { Plus, Users, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import { usePolls } from '@/hooks/usePolls';
import PollCard from '../PollCard';
import CreatePoll from '../CreatePoll';

interface PollsSectionProps {
  // isPremiumUser removed - all users have access to all features now
}

const PollsSection: React.FC<PollsSectionProps> = () => {
  const { user } = useAuth();
  const { polls, isLoading, error } = usePolls();
  const [showCreatePoll, setShowCreatePoll] = useState(false);

  // Allow viewing polls even when not logged in
  // if (!user) return null;

  // Filter out expired polls
  const activePolls = polls.filter(poll => 
    !poll.expires_at || new Date(poll.expires_at) > new Date()
  );

  console.log('PollsSection render:', { 
    pollsCount: activePolls.length, 
    isLoading, 
    error: error?.message,
    isPremiumUser 
  });

  return (
    <div className="space-y-4">
      {isPremiumUser && (
        <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <Users className="w-5 h-5 text-green-400 mr-2" />
              Community Polls
            </h3>
            {!showCreatePoll && (
              <Button 
                onClick={() => setShowCreatePoll(true)}
                className="bg-green-500 hover:bg-green-600"
                size="sm"
              >
                <Plus size={16} className="mr-1" />
                Create Poll
              </Button>
            )}
          </div>
          
          {showCreatePoll && (
            <CreatePoll onClose={() => setShowCreatePoll(false)} />
          )}
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load polls: {error.message}. Please try refreshing the page.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-600 rounded w-3/4"></div>
              <div className="h-3 bg-gray-600 rounded w-1/2"></div>
              <div className="space-y-2">
                <div className="h-8 bg-gray-600 rounded"></div>
                <div className="h-8 bg-gray-600 rounded"></div>
              </div>
            </div>
          </div>
        ) : activePolls.length > 0 ? (
          activePolls.map(poll => (
            <PollCard key={poll.id} poll={poll} />
          ))
        ) : (
          <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700 text-center">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center">
              <Users className="w-5 h-5 text-green-400 mr-2" />
              Community Polls
            </h3>
            <p className="text-gray-300">
              {error 
                ? 'Unable to load polls at this time. Please try again later.' 
                : 'No active polls right now. ' + (isPremiumUser ? 'Create the first one!' : 'Premium users can create polls.')
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PollsSection;

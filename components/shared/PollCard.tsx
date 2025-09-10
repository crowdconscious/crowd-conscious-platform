
import React, { useState } from 'react';
import { Clock, Users, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { usePolls } from '@/hooks/usePolls';
import { useAuth } from '@/contexts/AuthContext';
import { Poll, PollOption } from '@/types/poll';
import ShareableLinkButton from './ShareableLinkButton';

interface PollCardProps {
  poll: Poll;
}

const PollCard: React.FC<PollCardProps> = ({ poll }) => {
  const { user } = useAuth();
  const { vote, isVoting, submitTextResponse, isSubmittingTextResponse } = usePolls();
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textResponse, setTextResponse] = useState('');
  const [hasVoted, setHasVoted] = useState(false);

  const isExpired = poll.expires_at && new Date(poll.expires_at) < new Date();
  const canVote = user && !isExpired && !hasVoted && poll.user_vote === undefined;

  const handleVote = () => {
    if (!selectedOption || !user) return;
    
    vote({ pollId: poll.id, optionId: selectedOption });
    setHasVoted(true);
  };

  const handleTextSubmit = () => {
    if (!textResponse.trim() || !user) return;
    
    submitTextResponse({ pollId: poll.id, responseText: textResponse.trim() });
    setHasVoted(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="bg-gray-800 border-gray-700 hover:shadow-lg transition-shadow hover:border-green-500">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-white mb-2">
              {poll.question}
            </CardTitle>
            {poll.description && (
              <p className="text-gray-300 text-sm mb-3">{poll.description}</p>
            )}
            
            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <div className="flex items-center">
                <Users size={16} className="mr-1" />
                <span>{poll.total_votes} votes</span>
              </div>
              
              {poll.expires_at && (
                <div className="flex items-center">
                  <Clock size={16} className="mr-1" />
                  <span>Expires {formatDate(poll.expires_at)}</span>
                </div>
              )}
              
              {poll.creator_name && (
                <span>by {poll.creator_name}</span>
              )}
            </div>
          </div>
          
          {/* Share Button */}
          <ShareableLinkButton 
            contentType="poll" 
            contentId={poll.id}
            buttonVariant="outline"
            buttonSize="sm"
          />
        </div>
      </CardHeader>
      
      <CardContent>
        {isExpired && (
          <div className="bg-gray-700 border border-gray-600 rounded-lg p-3 mb-4">
            <p className="text-gray-300 text-sm">This poll has expired.</p>
          </div>
        )}

        {poll.poll_type === 'multiple_choice' ? (
          <div className="space-y-3">
            {poll.options.map((option: PollOption) => {
              const percentage = poll.total_votes > 0 ? (option.votes_count / poll.total_votes) * 100 : 0;
              const isSelected = selectedOption === option.id;
              const isUserVote = poll.user_vote === option.id;
              
              return (
                <div key={option.id} className="space-y-2">
                  <button
                    onClick={() => canVote && setSelectedOption(option.id)}
                    disabled={!canVote}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-green-500 bg-green-900/30'
                        : isUserVote
                        ? 'border-blue-500 bg-blue-900/30'
                        : 'border-gray-600 hover:border-gray-500 bg-gray-700'
                    } ${
                      !canVote ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-white">{option.option_text}</span>
                      <span className="text-sm text-gray-400">
                        {option.votes_count} votes ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isUserVote ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </button>
                </div>
              );
            })}
            
            {canVote && selectedOption && (
              <Button
                onClick={handleVote}
                disabled={isVoting}
                className="w-full bg-green-500 hover:bg-green-600 text-white mt-4"
              >
                {isVoting ? 'Submitting...' : 'Submit Vote'}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {poll.text_responses && poll.text_responses.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-white flex items-center">
                  <MessageCircle size={16} className="mr-2" />
                  Responses ({poll.text_responses.length})
                </h4>
                <div className="max-h-40 overflow-y-auto space-y-2">
                  {poll.text_responses.map((response) => (
                    <div key={response.id} className="bg-gray-700 rounded-lg p-3">
                      <p className="text-gray-200">{response.response_text}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(response.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {canVote && (
              <div className="space-y-3">
                <Textarea
                  value={textResponse}
                  onChange={(e) => setTextResponse(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full min-h-[80px] p-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-700 text-white"
                  maxLength={500}
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">
                    {textResponse.length}/500 characters
                  </span>
                  <Button
                    onClick={handleTextSubmit}
                    disabled={!textResponse.trim() || isSubmittingTextResponse}
                    className="bg-green-500 hover:bg-green-600 text-white"
                  >
                    {isSubmittingTextResponse ? 'Submitting...' : 'Submit Response'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PollCard;

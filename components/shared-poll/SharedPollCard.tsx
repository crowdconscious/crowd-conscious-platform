
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Users } from 'lucide-react';
import PollExpiredBanner from './PollExpiredBanner';
import PollResponseBanner from './PollResponseBanner';
import MultipleChoicePoll from './MultipleChoicePoll';
import TextResponsePoll from './TextResponsePoll';

interface SharedPollCardProps {
  poll: any;
  isExpired: boolean;
  hasResponded: boolean;
  selectedOption: string;
  textResponse: string;
  totalVotes: number;
  onOptionSelect: (optionId: string) => void;
  onTextChange: (text: string) => void;
  onVoteSubmit: () => void;
  onTextSubmit: () => void;
  isSubmitting: boolean;
}

const SharedPollCard: React.FC<SharedPollCardProps> = ({
  poll,
  isExpired,
  hasResponded,
  selectedOption,
  textResponse,
  totalVotes,
  onOptionSelect,
  onTextChange,
  onVoteSubmit,
  onTextSubmit,
  isSubmitting
}) => {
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
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-white mb-3">
          {poll.question}
        </CardTitle>
        {poll.description && (
          <p className="text-gray-400 mb-4">{poll.description}</p>
        )}
        
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center">
            <Users size={16} className="mr-1" />
            <span>{totalVotes} votes</span>
          </div>
          
          {poll.expires_at && (
            <div className="flex items-center">
              <Clock size={16} className="mr-1" />
              <span>Expires {formatDate(poll.expires_at)}</span>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {isExpired && <PollExpiredBanner />}
        {hasResponded && <PollResponseBanner />}

        {poll.poll_type === 'multiple_choice' ? (
          <MultipleChoicePoll
            options={poll.poll_options}
            selectedOption={selectedOption}
            onOptionSelect={onOptionSelect}
            onSubmit={onVoteSubmit}
            isExpired={isExpired}
            hasResponded={hasResponded}
            isSubmitting={isSubmitting}
            totalVotes={totalVotes}
          />
        ) : (
          <TextResponsePoll
            textResponse={textResponse}
            onTextChange={onTextChange}
            onSubmit={onTextSubmit}
            isExpired={isExpired}
            hasResponded={hasResponded}
            isSubmitting={isSubmitting}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default SharedPollCard;

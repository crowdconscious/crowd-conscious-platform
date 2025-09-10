
import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface TextResponsePollProps {
  textResponse: string;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
  isExpired: boolean;
  hasResponded: boolean;
  isSubmitting: boolean;
}

const TextResponsePoll: React.FC<TextResponsePollProps> = ({
  textResponse,
  onTextChange,
  onSubmit,
  isExpired,
  hasResponded,
  isSubmitting
}) => {
  if (isExpired || hasResponded) {
    return <div className="space-y-6"></div>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Textarea
          value={textResponse}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full min-h-[100px] p-4 bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          maxLength={500}
        />
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">
            {textResponse.length}/500 characters
          </span>
          <Button
            onClick={onSubmit}
            disabled={!textResponse.trim() || isSubmitting}
            className="bg-teal-500 hover:bg-teal-600 text-white"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Response'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TextResponsePoll;

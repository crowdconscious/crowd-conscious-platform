
import React from 'react';
import { Button } from '@/components/ui/button';

interface MultipleChoicePollProps {
  options: any[];
  selectedOption: string;
  onOptionSelect: (optionId: string) => void;
  onSubmit: () => void;
  isExpired: boolean;
  hasResponded: boolean;
  isSubmitting: boolean;
  totalVotes: number;
}

const MultipleChoicePoll: React.FC<MultipleChoicePollProps> = ({
  options,
  selectedOption,
  onOptionSelect,
  onSubmit,
  isExpired,
  hasResponded,
  isSubmitting,
  totalVotes
}) => {
  return (
    <div className="space-y-4">
      {options?.map((option: any) => {
        const percentage = totalVotes > 0 ? ((option.votes_count || 0) / totalVotes) * 100 : 0;
        const isSelected = selectedOption === option.id;
        
        return (
          <div key={option.id} className="space-y-2">
            <button
              onClick={() => !isExpired && !hasResponded && onOptionSelect(option.id)}
              disabled={isExpired || hasResponded}
              className={`w-full text-left p-4 rounded-lg border transition-colors ${
                isSelected
                  ? 'border-teal-500 bg-teal-500/10'
                  : 'border-gray-600 hover:border-gray-500'
              } ${
                isExpired || hasResponded ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-white">{option.option_text}</span>
                <span className="text-sm text-gray-400">
                  {option.votes_count || 0} votes ({percentage.toFixed(1)}%)
                </span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-teal-500 transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </button>
          </div>
        );
      })}
      
      {!isExpired && !hasResponded && selectedOption && (
        <Button
          onClick={onSubmit}
          disabled={isSubmitting}
          className="w-full bg-teal-500 hover:bg-teal-600 text-white mt-6"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Vote'}
        </Button>
      )}
    </div>
  );
};

export default MultipleChoicePoll;


import { useState } from 'react';
import { useAnonymousPollResponses } from '@/hooks/useAnonymousPollResponses';

export const useSharedPollResponses = () => {
  const { submitAnonymousResponse, isSubmitting } = useAnonymousPollResponses();
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textResponse, setTextResponse] = useState('');
  const [hasResponded, setHasResponded] = useState(false);

  const handleVote = async (pollId: string, token: string, onSuccess?: () => void) => {
    if (!selectedOption || !token || !pollId) {
      console.error('Missing data for vote:', { selectedOption, token, pollId });
      return;
    }
    
    console.log('Submitting vote:', { pollId, optionId: selectedOption, token });
    const success = await submitAnonymousResponse(pollId, token, { optionId: selectedOption });
    
    if (success) {
      setHasResponded(true);
      onSuccess?.();
    }
  };

  const handleTextSubmit = async (pollId: string, token: string) => {
    if (!textResponse.trim() || !token || !pollId) {
      console.error('Missing data for text response:', { textResponse: !!textResponse.trim(), token, pollId });
      return;
    }
    
    console.log('Submitting text response:', { pollId, response: textResponse.trim(), token });
    const success = await submitAnonymousResponse(pollId, token, { responseText: textResponse.trim() });
    
    if (success) {
      setHasResponded(true);
    }
  };

  return {
    selectedOption,
    setSelectedOption,
    textResponse,
    setTextResponse,
    hasResponded,
    handleVote,
    handleTextSubmit,
    isSubmitting
  };
};

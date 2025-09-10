
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useAnonymousPollResponses = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAnonymousResponse = async (
    pollId: string,
    linkToken: string,
    response: {
      optionId?: string;
      responseText?: string;
    }
  ) => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('anonymous_poll_responses')
        .insert({
          poll_id: pollId,
          link_token: linkToken,
          option_id: response.optionId || null,
          response_text: response.responseText || null,
          user_agent: navigator.userAgent,
          ip_address: null // Will be handled by RLS/triggers if needed
        });
      
      if (error) throw error;
      
      // Try to increment response count on the shareable link (non-blocking)
      try {
        await supabase.rpc('increment_link_stat', {
          p_link_token: linkToken,
          p_stat_type: 'response'
        });
      } catch (rpcError) {
        console.warn('Failed to increment link stat:', rpcError);
      }
      
      toast({
        title: "Response Submitted",
        description: "Thank you for participating in this poll!",
      });
      
      return true;
    } catch (error) {
      console.error('Error submitting anonymous poll response:', error);
      toast({
        title: "Error",
        description: "Failed to submit your response. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    submitAnonymousResponse,
    isSubmitting
  };
};

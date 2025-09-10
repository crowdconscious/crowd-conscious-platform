
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useAnonymousChallengeParticipation = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAnonymousParticipation = async (
    challengeId: string,
    linkToken: string,
    participationData: {
      name: string;
      email: string;
      commitment_message?: string;
    }
  ) => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('anonymous_challenge_participants')
        .insert({
          challenge_id: challengeId,
          link_token: linkToken,
          name: participationData.name,
          email: participationData.email,
          commitment_message: participationData.commitment_message || null,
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
        title: "Participation Confirmed",
        description: "You have joined this sustainability challenge!",
      });
      
      return true;
    } catch (error) {
      console.error('Error submitting anonymous challenge participation:', error);
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    submitAnonymousParticipation,
    isSubmitting
  };
};

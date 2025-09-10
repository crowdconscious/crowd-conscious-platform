
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useAnonymousInteractions = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const submitAnonymousPollResponse = async (
    pollId: string,
    linkToken: string,
    response: { optionId?: string; responseText?: string }
  ) => {
    setIsSubmitting(true);
    try {
      // Submit the anonymous response first (make RPC non-blocking)
      const { data: insertData, error } = await supabase
        .from('anonymous_poll_responses')
        .insert({
          poll_id: pollId,
          link_token: linkToken,
          option_id: response.optionId || null,
          response_text: (response.responseText || '').trim() || null,
          ip_address: null, // We're not capturing IP for privacy
          user_agent: navigator.userAgent
        })
        .select('id, option_id, response_text')
        .single();

      if (error) throw error;

      // Try to increment response count for the link (non-blocking)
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
        description: "Thank you for participating!",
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

  const submitAnonymousEventRegistration = async (
    eventId: string,
    linkToken: string,
    registration: { name: string; email: string; phone?: string }
  ) => {
    setIsRegistering(true);
    try {
      // First increment response count for the link
      await supabase.rpc('increment_link_stat', {
        p_link_token: linkToken,
        p_stat_type: 'response'
      });

      // Submit the anonymous registration
      const { error } = await supabase
        .from('anonymous_event_registrations')
        .insert({
          event_id: eventId,
          link_token: linkToken,
          name: registration.name,
          email: registration.email,
          phone: registration.phone || null,
          ip_address: null, // We're not capturing IP for privacy
          user_agent: navigator.userAgent
        });

      if (error) throw error;

      toast({
        title: "Registration Successful",
        description: "You're now registered for this event!",
      });

      return true;
    } catch (error) {
      console.error('Error submitting anonymous event registration:', error);
      toast({
        title: "Error",
        description: "Failed to register for the event. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsRegistering(false);
    }
  };

  const submitAnonymousChallengeParticipation = async (
    challengeId: string,
    linkToken: string,
    participation: { name: string; email: string; commitment_message?: string }
  ) => {
    setIsJoining(true);
    try {
      // First increment response count for the link
      await supabase.rpc('increment_link_stat', {
        p_link_token: linkToken,
        p_stat_type: 'response'
      });

      // Submit the anonymous participation
      const { error } = await supabase
        .from('anonymous_challenge_participants')
        .insert({
          challenge_id: challengeId,
          link_token: linkToken,
          name: participation.name,
          email: participation.email,
          commitment_message: participation.commitment_message || null,
          ip_address: null, // We're not capturing IP for privacy
          user_agent: navigator.userAgent
        });

      if (error) throw error;

      toast({
        title: "Participation Confirmed",
        description: "You're now part of this challenge!",
      });

      return true;
    } catch (error) {
      console.error('Error submitting anonymous challenge participation:', error);
      toast({
        title: "Error",
        description: "Failed to join the challenge. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsJoining(false);
    }
  };

  // Provide alias methods for backward compatibility
  const submitPollResponse = submitAnonymousPollResponse;
  const registerForEvent = submitAnonymousEventRegistration;
  const joinChallenge = submitAnonymousChallengeParticipation;

  return {
    submitAnonymousPollResponse,
    submitAnonymousEventRegistration,
    submitAnonymousChallengeParticipation,
    // Alias methods for backward compatibility
    submitPollResponse,
    registerForEvent,
    joinChallenge,
    // Loading states
    isSubmitting,
    isRegistering,
    isJoining
  };
};


import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useAnonymousEventRegistration = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAnonymousRegistration = async (
    eventId: string,
    linkToken: string,
    registrationData: {
      name: string;
      email: string;
      phone?: string;
    }
  ) => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('anonymous_event_registrations')
        .insert({
          event_id: eventId,
          link_token: linkToken,
          name: registrationData.name,
          email: registrationData.email,
          phone: registrationData.phone || null,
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
        title: "Registration Successful",
        description: "You have been registered for this event!",
      });
      
      return true;
    } catch (error) {
      console.error('Error submitting anonymous event registration:', error);
      toast({
        title: "Error",
        description: "Failed to register for event. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    submitAnonymousRegistration,
    isSubmitting
  };
};

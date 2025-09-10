
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const useMonthlyEmail = () => {
  const { user } = useAuth();
  const [isSending, setIsSending] = useState(false);

  const sendMonthlyEmail = async (month?: number, year?: number) => {
    if (!user) {
      toast.error('You must be logged in to send email summaries');
      return;
    }

    setIsSending(true);
    
    try {
      console.log('Sending monthly email summary...');
      
      const { data, error } = await supabase.functions.invoke('send-monthly-summary', {
        body: {
          userId: user.id,
          month,
          year
        }
      });

      if (error) {
        console.error('Error sending monthly email:', error);
        toast.error('Failed to send monthly summary email');
        return;
      }

      console.log('Monthly email sent successfully:', data);
      toast.success('Monthly summary email sent successfully!');
      
    } catch (error: any) {
      console.error('Error in sendMonthlyEmail:', error);
      toast.error('Failed to send monthly summary email');
    } finally {
      setIsSending(false);
    }
  };

  return {
    sendMonthlyEmail,
    isSending
  };
};

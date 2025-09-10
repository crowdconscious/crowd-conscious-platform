
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCertificationReminder = () => {
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const sendReminders = async (businessId?: string, certificationId?: string) => {
    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-certification-reminders', {
        body: { 
          source: 'manual-admin-trigger',
          business_id: businessId,
          certification_id: certificationId,
        },
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: data.message || "Certification reminder process triggered successfully.",
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to trigger certification reminders: ${error.message || 'An unknown error occurred.'}`,
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return { sendReminders, isSending };
};

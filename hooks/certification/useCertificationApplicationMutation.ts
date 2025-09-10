
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { CertificationApplicationAnswer } from '@/types/certificationApplication';

export const useCertificationApplicationMutation = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      businessId,
      certificationId,
      message,
      answers,
    }: {
      businessId: string;
      certificationId: string;
      message?: string;
      answers?: CertificationApplicationAnswer[];
    }) => {
      if (!user) throw new Error('Must be logged in');

      // Determine if this is a profile-based application
      const isProfileBased = businessId.startsWith('profile-');
      let actualBusinessId = null;

      if (!isProfileBased) {
        actualBusinessId = businessId;
      }

      const { data, error } = await supabase
        .from('certification_applications')
        .insert({
          business_id: actualBusinessId,
          certification_id: certificationId,
          applicant_id: user.id,
          application_message: message || null,
          profile_based: isProfileBased,
        })
        .select()
        .single();

      if (error) throw error;

      if (answers && answers.length > 0) {
        const answersToInsert = answers.map((answer) => ({
          application_id: data.id,
          question_id: answer.question_id,
          selected_option_id: answer.selected_option_id,
        }));

        const { error: answersError } = await supabase
          .from('certification_application_answers')
          .insert(answersToInsert);

        if (answersError) {
          await supabase.from('certification_applications').delete().eq('id', data.id);
          throw answersError;
        }

        // Call the RPC function to update the score
        const { error: scoreError } = await supabase.rpc('update_application_score', {
          p_application_id: data.id,
        });

        if (scoreError) {
          console.error('Failed to update application score:', scoreError);
          throw new Error(`Failed to calculate application score: ${scoreError.message}`);
        }
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-certification-applications'] });
      queryClient.invalidateQueries({ queryKey: ['user-businesses'] });
      toast.success('Application submitted successfully!');
    },
    onError: (error: any) => {
      if (error.code === '23505') {
        toast.error('You have already applied for this certification for this business');
      } else {
        toast.error(error.message || 'Failed to submit application');
      }
    },
  });
};

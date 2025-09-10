
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

export type QuestionnaireQuestionOption = Database['public']['Tables']['certification_question_options']['Row'];

export type QuestionnaireQuestion = Database['public']['Tables']['certification_questions']['Row'] & {
  certification_question_options: QuestionnaireQuestionOption[];
};

export type Questionnaire = Database['public']['Tables']['certification_questionnaires']['Row'] & {
  certification_questions: QuestionnaireQuestion[];
};

// Types for form data submission
export type QuestionnaireFormOption = {
  id?: string;
  option_text: string;
  value?: number | null;
};

export type QuestionnaireFormQuestion = {
  id?: string;
  question_text: string;
  weight?: number;
  certification_question_options: QuestionnaireFormOption[];
};

export type QuestionnaireFormData = {
  id?: string;
  title: string;
  certification_questions: QuestionnaireFormQuestion[];
};

export const useQuestionnaire = (certificationId: string | null) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const queryKey = ['questionnaire', certificationId];

  const { data: questionnaire, isLoading, isError } = useQuery<Questionnaire | null>({
    queryKey,
    queryFn: async () => {
      if (!certificationId) {
        return null;
      }
      
      const { data: qData, error: qError } = await supabase
        .from('certification_questionnaires')
        .select('*')
        .eq('certification_id', certificationId)
        .single();

      if (qError && qError.code !== 'PGRST116') {
        throw qError;
      }
      if (!qData) {
        return null;
      }

      const { data: questionsData, error: questionsError } = await supabase
        .from('certification_questions')
        .select(`*, certification_question_options(*)`)
        .eq('questionnaire_id', qData.id)
        .order('question_order', { ascending: true })
        .order('option_order', { foreignTable: 'certification_question_options', ascending: true });

      if (questionsError) throw questionsError;

      const enrichedQuestions = questionsData.map(q => ({
          ...q,
          certification_question_options: q.certification_question_options || []
      })) as QuestionnaireQuestion[];


      return { ...qData, certification_questions: enrichedQuestions };
    },
    enabled: !!certificationId,
  });

  const saveMutation = useMutation({
    mutationFn: async (formData: QuestionnaireFormData) => {
      const { id: formQuestionnaireId, title, certification_questions: formQuestions } = formData;
      
      const { data: savedQuestionnaire, error: qError } = await supabase
        .from('certification_questionnaires')
        .upsert({
          id: formQuestionnaireId || undefined,
          certification_id: certificationId,
          title: title || 'Untitled Questionnaire',
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (qError) throw qError;

      const newQuestionnaireId = savedQuestionnaire.id;

      const originalQuestions = questionnaire?.certification_questions || [];
      const formQuestionIds = formQuestions?.map(q => q.id).filter(Boolean) || [];
      
      const questionsToDelete = originalQuestions.filter(q => !formQuestionIds.includes(q.id));
      if (questionsToDelete.length > 0) {
        const { error } = await supabase
          .from('certification_questions')
          .delete()
          .in('id', questionsToDelete.map(q => q.id));
        if (error) throw error;
      }

      if (formQuestions) {
        for (const [qIndex, formQuestion] of formQuestions.entries()) {
          const questionToUpsert: {
            id?: string;
            questionnaire_id: string;
            question_text: string;
            question_order: number;
            weight?: number;
          } = {
            questionnaire_id: newQuestionnaireId,
            question_text: formQuestion.question_text,
            question_order: qIndex,
            weight: typeof formQuestion.weight === 'number' ? formQuestion.weight : 1,
          };
          if (formQuestion.id) {
            questionToUpsert.id = formQuestion.id;
          }

          const { data: savedQuestion, error: questionError } = await supabase
            .from('certification_questions')
            .upsert(questionToUpsert)
            .select()
            .single();
          if (questionError) throw questionError;
          const newQuestionId = savedQuestion.id;

          const originalOptions = originalQuestions.find(q => q.id === formQuestion.id)?.certification_question_options || [];
          const formOptions = formQuestion.certification_question_options || [];
          const formOptionIds = formOptions.map(o => o.id).filter(Boolean);

          const optionsToDelete = originalOptions.filter(o => !formOptionIds.includes(o.id));
          if (optionsToDelete.length > 0) {
            const { error } = await supabase
              .from('certification_question_options')
              .delete()
              .in('id', optionsToDelete.map(o => o.id));
            if (error) throw error;
          }

          if (formOptions.length > 0) {
            const optionsToUpsert = formOptions.map((opt, oIndex) => {
              const optionData: {
                id?: string;
                question_id: string;
                option_text: string;
                option_order: number;
                value?: number | null;
              } = {
                question_id: newQuestionId,
                option_text: opt.option_text,
                option_order: oIndex,
                value: opt.value ?? null,
              };
              if (opt.id) {
                optionData.id = opt.id;
              }
              return optionData;
            });
            const { error: optionsError } = await supabase
              .from('certification_question_options')
              .upsert(optionsToUpsert);
            if (optionsError) throw optionsError;
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast({
        title: "Success",
        description: "Questionnaire saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to save questionnaire: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  return { questionnaire, isLoading, isError, saveMutation };
};

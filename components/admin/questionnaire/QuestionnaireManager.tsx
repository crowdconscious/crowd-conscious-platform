import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useQuestionnaire, QuestionnaireFormData } from '@/hooks/useQuestionnaire';
import { questionnaireSchema } from '@/lib/validations/questionnaire';
import QuestionnaireForm from './QuestionnaireForm';

interface QuestionnaireManagerProps {
  certificationId: string;
  isOpen: boolean;
  onClose: () => void;
}

const QuestionnaireManager: React.FC<QuestionnaireManagerProps> = ({
  certificationId,
  isOpen,
  onClose,
}) => {
  const { questionnaire, isLoading, saveMutation } = useQuestionnaire(certificationId);

  const form = useForm<QuestionnaireFormData>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: {
      title: '',
      certification_questions: [],
    },
  });
  
  useEffect(() => {
    if (questionnaire) {
      form.reset({
        id: questionnaire.id,
        title: questionnaire.title,
        certification_questions: questionnaire.certification_questions.map(q => ({
          id: q.id,
          question_text: q.question_text,
          certification_question_options: q.certification_question_options.map(o => ({
            id: o.id,
            option_text: o.option_text,
            value: o.value
          }))
        }))
      });
    } else if (!isLoading) {
        form.reset({
            title: 'New Questionnaire',
            certification_questions: []
        });
    }
  }, [questionnaire, form, isLoading]);
  
  const onSubmit = (data: QuestionnaireFormData) => {
    saveMutation.mutate(data, {
        onSuccess: () => {
            onClose();
        }
    });
  };

  if (isLoading) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl bg-gray-800 border-gray-700 text-white">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Manage Questionnaire</DialogTitle>
                </DialogHeader>
                <div className="flex justify-center items-center h-64">
                    <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </DialogContent>
        </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-gray-800 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Manage Questionnaire</DialogTitle>
          <DialogDescription className="text-gray-400">
            For certification ID: {certificationId}
          </DialogDescription>
        </DialogHeader>
        <QuestionnaireForm
            form={form}
            onSubmit={onSubmit}
            onClose={onClose}
            isSaving={saveMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
};

export default QuestionnaireManager;

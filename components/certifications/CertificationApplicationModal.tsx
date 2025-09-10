
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCertificationApplications } from '@/hooks/useCertificationApplications';
import { useQuestionnaire } from '@/hooks/useQuestionnaire';
import { useIsMobile } from '@/hooks/use-mobile';
import BusinessSelector from './BusinessSelector';
import CertificationSelector from './CertificationSelector';
import CertificationInfo from './CertificationInfo';
import QuestionnaireDisplay from './QuestionnaireDisplay';
import ApplicationMessage from './ApplicationMessage';

interface CertificationApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CertificationApplicationModal: React.FC<CertificationApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedBusiness, setSelectedBusiness] = useState('');
  const [selectedCertification, setSelectedCertification] = useState('');
  const [message, setMessage] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  const { 
    userBusinesses, 
    availableCertifications, 
    userApplications,
    applyForCertification 
  } = useCertificationApplications();

  const { questionnaire, isLoading: questionnaireLoading } = useQuestionnaire(selectedCertification);
  const isMobile = useIsMobile();

  useEffect(() => {
    setAnswers({});
  }, [selectedCertification]);

  const handleAnswerChange = (questionId: string, optionId: string) => {
    setAnswers(prev => ({
        ...prev,
        [questionId]: optionId,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusiness || !selectedCertification) return;

    const answersForMutation = questionnaire && questionnaire.certification_questions.length > 0
      ? Object.entries(answers).map(([question_id, selected_option_id]) => ({
          question_id,
          selected_option_id
        }))
      : undefined;

    applyForCertification.mutate({
      businessId: selectedBusiness,
      certificationId: selectedCertification,
      message: message.trim() || undefined,
      answers: answersForMutation,
    }, {
      onSuccess: () => {
        // Reset form
        setSelectedBusiness('');
        setSelectedCertification('');
        setMessage('');
        setAnswers({});
        onClose();
      }
    });
  };

  const isAlreadyApplied = (businessId: string, certificationId: string) => {
    return userApplications.some(app => 
      app.business_id === businessId && 
      app.certification_id === certificationId
    );
  };

  const selectedCertificationData = availableCertifications.find(c => c.id === selectedCertification);

  const isQuestionnaireComplete = !questionnaire || 
    !questionnaire.certification_questions ||
    questionnaire.certification_questions.length === 0 ||
    questionnaire.certification_questions.every(q => !!answers[q.id]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-800">
            Apply for Certification
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <BusinessSelector
            userBusinesses={userBusinesses}
            selectedBusiness={selectedBusiness}
            onValueChange={setSelectedBusiness}
          />

          <CertificationSelector
            availableCertifications={availableCertifications}
            selectedCertification={selectedCertification}
            onValueChange={setSelectedCertification}
            selectedBusiness={selectedBusiness}
            isAlreadyApplied={isAlreadyApplied}
          />
          
          <CertificationInfo certificationData={selectedCertificationData} />
          
          <QuestionnaireDisplay
            questionnaire={questionnaire}
            isLoading={questionnaireLoading}
            answers={answers}
            onAnswerChange={handleAnswerChange}
            isMobile={isMobile}
          />

          <ApplicationMessage message={message} onChange={(e) => setMessage(e.target.value)} />

          <div className="flex space-x-3">
            <Button
              type="submit"
              disabled={!selectedBusiness || !selectedCertification || !isQuestionnaireComplete || applyForCertification.isPending || questionnaireLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {applyForCertification.isPending ? 'Submitting...' : 'Submit Application'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CertificationApplicationModal;

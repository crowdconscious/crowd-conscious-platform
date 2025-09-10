
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { UseMutationResult } from '@tanstack/react-query';
import ApplicationQuestionnaireResults from './ApplicationQuestionnaireResults';
import ApplicationHeader from './ApplicationHeader';
import ApplicationDetails from './ApplicationDetails';
import CertificationChallenge from './CertificationChallenge';
import CertificateManagement from './CertificateManagement';
import AdminActions from './AdminActions';

type Answer = {
  id: string;
  certification_questions: { question_text: string } | null;
  certification_question_options: { option_text: string; value: number | null } | null;
};

type Application = {
    id: string;
    status: 'pending' | 'approved' | 'rejected';
    applied_at: string;
    application_message: string | null;
    admin_notes: string | null;
    certificate_url: string | null;
    score: number | null;
    certifications: { name: string; description: string | null } | null;
    business_locations: { name: string; address: string } | null;
    applicant_profiles: { full_name: string; email: string } | null;
    certification_challenges: {
        status: string;
        interaction_count: number;
        required_interactions: number;
        end_date: string;
    } | null;
    certification_application_answers: Answer[];
};

interface ApplicationCardProps {
    application: Application;
    updateApplicationMutation: UseMutationResult<void, Error, { applicationId: string; status: "approved" | "rejected"; adminNotes?: string | undefined; }, unknown>;
    uploadingFiles: Record<string, boolean>;
    handleCertificateUpload: (applicationId: string, file: File) => void;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({
    application,
    updateApplicationMutation,
    uploadingFiles,
    handleCertificateUpload
}) => {
    return (
        <Card id={`application-${application.id}`} className="bg-gray-800 border-gray-700 transition-all duration-300">
            <ApplicationHeader application={application} />
            <CardContent className="space-y-4">
                <ApplicationDetails application={application} />

                {application.certification_application_answers && application.certification_application_answers.length > 0 && (
                  <ApplicationQuestionnaireResults
                      answers={application.certification_application_answers}
                      score={application.score}
                  />
                )}

                <CertificationChallenge challenge={application.certification_challenges} />

                <CertificateManagement
                    applicationId={application.id}
                    certificateUrl={application.certificate_url}
                    uploading={uploadingFiles[application.id] || false}
                    handleCertificateUpload={handleCertificateUpload}
                />

                {application.admin_notes && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-300 mb-1">Admin Notes</h4>
                    <p className="text-gray-300 bg-gray-700 p-3 rounded">{application.admin_notes}</p>
                  </div>
                )}
                
                <AdminActions 
                    application={application}
                    updateApplicationMutation={updateApplicationMutation}
                />
            </CardContent>
        </Card>
    );
}

export default ApplicationCard;

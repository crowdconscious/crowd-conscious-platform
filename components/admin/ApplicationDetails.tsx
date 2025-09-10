
import React from 'react';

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

interface ApplicationDetailsProps {
    application: Application;
}

const ApplicationDetails: React.FC<ApplicationDetailsProps> = ({ application }) => {
    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Business</h4>
                <p className="text-white">{application.business_locations?.name}</p>
                <p className="text-gray-400 text-sm">{application.business_locations?.address}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Applicant</h4>
                <p className="text-white">{application.applicant_profiles?.full_name}</p>
                <p className="text-gray-400 text-sm">{application.applicant_profiles?.email}</p>
              </div>
            </div>

            {application.application_message && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Application Message</h4>
                <p className="text-gray-300 bg-gray-700 p-3 rounded">{application.application_message}</p>
              </div>
            )}

            {application.certifications?.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Certification Description</h4>
                <p className="text-gray-400">{application.certifications.description}</p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-medium text-gray-300 mb-1">Applied On</h4>
              <p className="text-gray-400">{new Date(application.applied_at).toLocaleDateString()} at {new Date(application.applied_at).toLocaleTimeString()}</p>
            </div>
        </>
    );
};

export default ApplicationDetails;

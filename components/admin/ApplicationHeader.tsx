
import React from 'react';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X, Clock, Award, Star } from 'lucide-react';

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

const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="secondary" className="bg-green-100 text-green-800"><Check className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="secondary" className="bg-red-100 text-red-800"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
};

interface ApplicationHeaderProps {
    application: Application;
}

const ApplicationHeader: React.FC<ApplicationHeaderProps> = ({ application }) => {
    const calculatedScore = application.certification_application_answers.reduce((acc, answer) => {
        return acc + (answer.certification_question_options?.value || 0);
    }, 0);

    const score = application.score ?? (application.certification_application_answers.length > 0 ? calculatedScore : null);

    return (
        <CardHeader>
            <div className="flex items-start justify-between">
                <CardTitle className="text-white flex items-center space-x-2">
                    <Award className="w-5 h-5 text-yellow-500" />
                    <span>{application.certifications?.name}</span>
                </CardTitle>
                <div className="flex flex-col items-end space-y-2">
                    {getStatusBadge(application.status)}
                    {score !== null && application.certification_application_answers.length > 0 && (
                        <div className="bg-blue-600/20 border border-blue-500/30 rounded-lg px-3 py-1 flex items-center space-x-2">
                            <Star className="w-4 h-4 text-blue-400" />
                            <span className="text-blue-300 font-semibold text-sm">Score:</span>
                            <span className="text-blue-100 font-bold text-base">{score}</span>
                            <span className="text-blue-300 text-sm">pts</span>
                        </div>
                    )}
                </div>
            </div>
        </CardHeader>
    );
};

export default ApplicationHeader;

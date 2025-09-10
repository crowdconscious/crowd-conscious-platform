
import React from 'react';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { UseMutationResult } from '@tanstack/react-query';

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


interface AdminActionsProps {
    application: Application;
    updateApplicationMutation: UseMutationResult<void, Error, { applicationId: string; status: "approved" | "rejected"; adminNotes?: string | undefined; }, unknown>;
}

const AdminActions: React.FC<AdminActionsProps> = ({ application, updateApplicationMutation }) => {
    if (application.status !== 'pending') {
        return null;
    }

    return (
        <div className="flex space-x-2 pt-4 border-t border-gray-700">
            <Button
                onClick={() => updateApplicationMutation.mutate({
                    applicationId: application.id,
                    status: 'approved'
                })}
                className="bg-green-600 hover:bg-green-700"
                disabled={!application.certificate_url}
            >
                <Check className="w-4 h-4 mr-1" />
                Approve
            </Button>
            <Button
                onClick={() => updateApplicationMutation.mutate({
                    applicationId: application.id,
                    status: 'rejected'
                })}
                variant="destructive"
            >
                <X className="w-4 h-4 mr-1" />
                Reject
            </Button>
            {!application.certificate_url && (
                <p className="text-xs text-yellow-400 self-center ml-2">
                    Upload certificate before approving
                </p>
            )}
        </div>
    );
};

export default AdminActions;

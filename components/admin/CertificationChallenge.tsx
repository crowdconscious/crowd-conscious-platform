
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Target } from 'lucide-react';

type Challenge = {
    status: string;
    interaction_count: number;
    required_interactions: number;
    end_date: string;
};

interface CertificationChallengeProps {
    challenge: Challenge | null;
}

const CertificationChallenge: React.FC<CertificationChallengeProps> = ({ challenge }) => {
    if (!challenge) {
        return null;
    }

    return (
        <div className="border-t border-gray-700 pt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center">
                <Target className="w-4 h-4 mr-2 text-blue-400" />
                Certification Challenge
            </h4>
            <div className="p-3 bg-gray-700/50 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm">Status:</span>
                    <Badge variant="outline" className={`capitalize border-${challenge.status === 'active' ? 'blue' : challenge.status === 'completed' ? 'green' : 'red'}-500 text-white`}>
                        {challenge.status}
                    </Badge>
                </div>
                <div className="space-y-1">
                    <div className="flex justify-between items-center text-sm text-gray-300">
                        <span>Progress</span>
                        <span>{challenge.interaction_count} / {challenge.required_interactions}</span>
                    </div>
                    <Progress value={(challenge.interaction_count / challenge.required_interactions) * 100} className="[&>*]:bg-blue-400" />
                </div>
                <div className="text-xs text-gray-400">
                    Ends on: {new Date(challenge.end_date).toLocaleDateString()}
                </div>
            </div>
        </div>
    );
};

export default CertificationChallenge;

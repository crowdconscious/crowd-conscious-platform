
import React from 'react';
import { useCertificationChallenges } from '@/hooks/useCertificationChallenges';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow, format } from 'date-fns';
import { Target, Calendar, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const CertificationChallengesList: React.FC = () => {
  const { data: challenges, isLoading } = useCertificationChallenges();

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'active':
        return { icon: <Target className="w-4 h-4 text-blue-500" />, color: 'bg-blue-100 text-blue-800', text: 'Active' };
      case 'completed':
        return { icon: <CheckCircle className="w-4 h-4 text-green-500" />, color: 'bg-green-100 text-green-800', text: 'Completed' };
      case 'failed':
        return { icon: <XCircle className="w-4 h-4 text-red-500" />, color: 'bg-red-100 text-red-800', text: 'Failed' };
      default:
        return { icon: <AlertTriangle className="w-4 h-4 text-gray-500" />, color: 'bg-gray-100 dark:bg-gray-700 text-gray-800', text: 'Unknown' };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center">
            <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  const activeChallenges = challenges?.filter(c => c.status === 'active') || [];
  const pastChallenges = challenges?.filter(c => c.status !== 'active') || [];

  if (!challenges || challenges.length === 0) {
    return null; // Don't render anything if there are no challenges
  }

  return (
    <div className="space-y-8 mb-8">
      <Card>
        <CardHeader>
          <CardTitle>Active Certification Challenges</CardTitle>
        </CardHeader>
        <CardContent>
          {activeChallenges.length > 0 ? (
            <div className="space-y-6">
              {activeChallenges.map((challenge) => {
                const progress = Math.min(100, (challenge.interaction_count / challenge.required_interactions) * 100);
                const statusInfo = getStatusInfo(challenge.status);
                
                return (
                  <div key={challenge.id} className="p-4 border rounded-lg hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-gray-800">{challenge.certifications?.name}</h4>
                        <p className="text-sm text-gray-600">For: {challenge.business_locations?.name}</p>
                      </div>
                      <Badge className={`${statusInfo.color} flex items-center`}>
                        {statusInfo.icon}
                        <span className="ml-1.5">{statusInfo.text}</span>
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium text-gray-700">Progress</span>
                        <span>{challenge.interaction_count} / {challenge.required_interactions} interactions</span>
                      </div>
                      <Progress value={progress} className="w-full" />
                    </div>

                    <div className="flex items-center text-xs text-gray-500 mt-3">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>Ends {formatDistanceToNow(new Date(challenge.end_date), { addSuffix: true })}</span>
                      <span className="mx-2">|</span>
                      <span>End Date: {format(new Date(challenge.end_date), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500">No active challenges. Approved certifications will appear here as challenges.</p>
          )}
        </CardContent>
      </Card>
      
      {pastChallenges.length > 0 && (
          <Card>
          <CardHeader>
            <CardTitle>Past Challenges</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {pastChallenges.map((challenge) => {
                 const statusInfo = getStatusInfo(challenge.status);
                 return (
                   <div key={challenge.id} className="p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                     <div className="flex items-center justify-between">
                       <div>
                         <h5 className="font-medium text-gray-700">{challenge.certifications?.name}</h5>
                         <p className="text-xs text-gray-500">For: {challenge.business_locations?.name}</p>
                       </div>
                       <Badge className={`${statusInfo.color} flex items-center`}>
                         {statusInfo.icon}
                         <span className="ml-1.5">{statusInfo.text}</span>
                       </Badge>
                     </div>
                   </div>
                 );
               })}
             </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
};

export default CertificationChallengesList;


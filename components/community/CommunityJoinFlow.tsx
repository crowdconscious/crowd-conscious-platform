import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Shield, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ArrowRight 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import CommunityApplicationForm from './CommunityApplicationForm';

interface CommunityJoinFlowProps {
  isOpen: boolean;
  onClose: () => void;
  communityId: string;
  communityName: string;
  accessType: 'open' | 'application_required' | 'invite_only' | 'closed';
  guidelines?: string | null;
  locationRequired?: boolean;
  onJoinSuccess: () => void;
}

interface ApplicationStatus {
  status: 'none' | 'pending' | 'approved' | 'rejected';
  application?: any;
}

const CommunityJoinFlow: React.FC<CommunityJoinFlowProps> = ({
  isOpen,
  onClose,
  communityId,
  communityName,
  accessType,
  guidelines,
  locationRequired,
  onJoinSuccess
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'info' | 'application' | 'invite'>('info');
  const [applicationStatus, setApplicationStatus] = useState<ApplicationStatus>({ status: 'none' });

  useEffect(() => {
    if (isOpen && user) {
      checkApplicationStatus();
    }
  }, [isOpen, user, communityId]);

  const checkApplicationStatus = async () => {
    if (!user) return;

    try {
      // Check if user is already a member
      const { data: memberData } = await supabase
        .from('community_stakeholders')
        .select('*')
        .eq('community_id', communityId)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (memberData) {
        onJoinSuccess();
        onClose();
        return;
      }

      // Check for existing applications
      const { data: applicationData } = await supabase
        .from('community_membership_applications')
        .select('*')
        .eq('community_id', communityId)
        .eq('applicant_id', user.id)
        .in('status', ['pending', 'approved'])
        .order('created_at', { ascending: false })
        .maybeSingle();

      if (applicationData) {
        setApplicationStatus({
          status: applicationData.status as any,
          application: applicationData
        });
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const handleDirectJoin = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('community_stakeholders')
        .insert({
          community_id: communityId,
          user_id: user.id,
          role: 'member',
          voting_power: 1,
          is_active: true,
          joined_at: new Date().toISOString()
        });

      if (error) throw error;

      toast({
        title: 'Welcome!',
        description: `You have successfully joined ${communityName}`,
      });

      onJoinSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error joining community:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to join community',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationSubmit = async (applicationData: any) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('community_membership_applications')
        .insert({
          community_id: communityId,
          applicant_id: user.id,
          motivation: applicationData.motivation,
          skills_experience: applicationData.skillsExperience,
          location: applicationData.location,
          commitment_level: applicationData.commitmentLevel,
          guidelines_accepted: applicationData.guidelinesAccepted,
          application_data: applicationData.additionalData || {}
        });

      if (error) throw error;

      toast({
        title: 'Application Submitted',
        description: 'Your application has been submitted for review. You will be notified once it has been processed.',
      });

      setApplicationStatus({ status: 'pending' });
      setStep('info');
    } catch (error: any) {
      console.error('Error submitting application:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit application',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const getAccessTypeInfo = () => {
    switch (accessType) {
      case 'open':
        return {
          icon: <Users className="w-5 h-5" />,
          title: 'Open Community',
          description: 'Anyone can join this community instantly',
          color: 'bg-green-500'
        };
      case 'application_required':
        return {
          icon: <Shield className="w-5 h-5" />,
          title: 'Application Required',
          description: 'Submit an application to join this community',
          color: 'bg-blue-500'
        };
      case 'invite_only':
        return {
          icon: <Clock className="w-5 h-5" />,
          title: 'Invite Only',
          description: 'Members can only join by invitation',
          color: 'bg-yellow-500'
        };
      case 'closed':
        return {
          icon: <XCircle className="w-5 h-5" />,
          title: 'Closed Community',
          description: 'This community is not accepting new members',
          color: 'bg-red-500'
        };
    }
  };

  const getApplicationStatusInfo = () => {
    switch (applicationStatus.status) {
      case 'pending':
        return {
          icon: <Clock className="w-5 h-5" />,
          title: 'Application Pending',
          description: 'Your application is being reviewed by community moderators',
          color: 'bg-yellow-500',
          textColor: 'text-yellow-700'
        };
      case 'approved':
        return {
          icon: <CheckCircle className="w-5 h-5" />,
          title: 'Application Approved',
          description: 'Congratulations! Your application has been approved',
          color: 'bg-green-500',
          textColor: 'text-green-700'
        };
      case 'rejected':
        return {
          icon: <XCircle className="w-5 h-5" />,
          title: 'Application Rejected',
          description: 'Your application was not approved. You can apply again.',
          color: 'bg-red-500',
          textColor: 'text-red-700'
        };
      default:
        return null;
    }
  };

  const renderContent = () => {
    const accessInfo = getAccessTypeInfo();
    const statusInfo = getApplicationStatusInfo();

    if (step === 'application') {
      return (
        <CommunityApplicationForm
          communityName={communityName}
          guidelines={guidelines}
          locationRequired={locationRequired}
          onSubmit={handleApplicationSubmit}
          onCancel={() => setStep('info')}
          loading={loading}
        />
      );
    }

    if (step === 'invite') {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Invite Only Community</h3>
            <p className="text-muted-foreground">
              This community only accepts members by invitation. You can request an invitation from existing members.
            </p>
          </div>
          
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <h4 className="font-medium text-foreground mb-2">How to get an invitation:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Connect with existing community members</li>
                <li>• Participate in related events and activities</li>
                <li>• Demonstrate alignment with community values</li>
                <li>• Contact community moderators through official channels</li>
              </ul>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Close
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Access Type Info */}
        <div className="text-center">
          <Badge className={`${accessInfo.color} text-white mb-4`}>
            {accessInfo.icon}
            <span className="ml-2">{accessInfo.title}</span>
          </Badge>
          <h3 className="text-lg font-semibold text-foreground mb-2">Join {communityName}</h3>
          <p className="text-muted-foreground">{accessInfo.description}</p>
        </div>

        {/* Application Status */}
        {statusInfo && (
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${statusInfo.color} text-white shrink-0`}>
                  {statusInfo.icon}
                </div>
                <div>
                  <h4 className={`font-medium ${statusInfo.textColor}`}>{statusInfo.title}</h4>
                  <p className="text-sm text-muted-foreground">{statusInfo.description}</p>
                  {applicationStatus.application && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Submitted: {new Date(applicationStatus.application.created_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Community Guidelines */}
        {guidelines && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Community Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{guidelines}</p>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          
          {accessType === 'open' && applicationStatus.status === 'none' && (
            <Button 
              onClick={handleDirectJoin} 
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Joining...' : 'Join Community'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {accessType === 'application_required' && applicationStatus.status === 'none' && (
            <Button 
              onClick={() => setStep('application')}
              className="flex-1"
            >
              Apply to Join
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {accessType === 'application_required' && applicationStatus.status === 'rejected' && (
            <Button 
              onClick={() => setStep('application')}
              className="flex-1"
            >
              Apply Again
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {accessType === 'invite_only' && (
            <Button 
              onClick={() => setStep('invite')}
              variant="secondary"
              className="flex-1"
            >
              Request Invite
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {accessType === 'closed' && (
            <Button disabled className="flex-1">
              Community Closed
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === 'application' ? 'Application Form' : 
             step === 'invite' ? 'Request Invitation' : 
             'Join Community'}
          </DialogTitle>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
};

export default CommunityJoinFlow;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  User, 
  Calendar, 
  MapPin, 
  Activity,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Application {
  id: string;
  applicant_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
  motivation: string;
  skills_experience?: string;
  location?: string;
  commitment_level: string;
  guidelines_accepted: boolean;
  created_at: string;
  review_notes?: string;
  applicant?: {
    full_name?: string;
    email?: string;
  };
}

interface CommunityModerationPanelProps {
  communityId: string;
  communityName: string;
}

const CommunityModerationPanel: React.FC<CommunityModerationPanelProps> = ({
  communityId,
  communityName
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user && communityId) {
      fetchApplications();
    }
  }, [user, communityId]);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('community_membership_applications')
        .select(`
          *,
          profiles:applicant_id!inner (
            full_name,
            email
          )
        `)
        .eq('community_id', communityId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setApplications(data?.map((app: any) => ({
        ...app,
        applicant: app.profiles
      })) || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: 'Error',
        description: 'Failed to load applications',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationReview = async (
    applicationId: string, 
    status: 'approved' | 'rejected',
    notes?: string
  ) => {
    if (!user) return;

    setProcessingId(applicationId);
    try {
      const { error } = await supabase
        .from('community_membership_applications')
        .update({
          status,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          review_notes: notes || null
        })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: status === 'approved' ? 'Application Approved' : 'Application Rejected',
        description: `The application has been ${status}.`,
      });

      // Refresh applications
      await fetchApplications();
      
      // Clear review notes for this application
      setReviewNotes(prev => ({ ...prev, [applicationId]: '' }));
    } catch (error: any) {
      console.error('Error reviewing application:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to process application',
        variant: 'destructive'
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'approved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-50 dark:bg-gray-8000';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getCommitmentLevelDisplay = (level: string) => {
    const levels = {
      observer: 'Observer',
      occasional: 'Occasional Participant',
      regular: 'Regular Participant',
      active: 'Highly Active',
      leader: 'Leadership Role'
    };
    return levels[level as keyof typeof levels] || level;
  };

  const renderApplicationCard = (application: Application) => (
    <Card key={application.id} className="mb-4">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">
              {application.applicant?.full_name || 'Anonymous User'}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {application.applicant?.email}
            </p>
          </div>
          <Badge className={`${getStatusColor(application.status)} text-white`}>
            {getStatusIcon(application.status)}
            <span className="ml-1 capitalize">{application.status}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Application Details */}
        <div className="grid gap-4">
          <div>
            <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Motivation
            </h4>
            <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
              {application.motivation}
            </p>
          </div>

          {application.skills_experience && (
            <div>
              <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Skills & Experience
              </h4>
              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                {application.skills_experience}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {application.location && (
              <div>
                <h4 className="font-medium text-foreground mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </h4>
                <p className="text-sm text-muted-foreground">{application.location}</p>
              </div>
            )}

            <div>
              <h4 className="font-medium text-foreground mb-1 flex items-center gap-2">
                <User className="w-4 h-4" />
                Commitment Level
              </h4>
              <p className="text-sm text-muted-foreground">
                {getCommitmentLevelDisplay(application.commitment_level)}
              </p>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-1 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Applied
              </h4>
              <p className="text-sm text-muted-foreground">
                {new Date(application.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {application.review_notes && (
            <div>
              <h4 className="font-medium text-foreground mb-2">Review Notes</h4>
              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                {application.review_notes}
              </p>
            </div>
          )}
        </div>

        {/* Review Actions */}
        {application.status === 'pending' && (
          <div className="space-y-3 pt-4 border-t">
            <div>
              <label className="text-sm font-medium text-foreground">Review Notes (Optional)</label>
              <Textarea
                placeholder="Add notes about your decision..."
                value={reviewNotes[application.id] || ''}
                onChange={(e) => setReviewNotes(prev => ({ 
                  ...prev, 
                  [application.id]: e.target.value 
                }))}
                className="mt-1"
                rows={2}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleApplicationReview(
                  application.id, 
                  'rejected', 
                  reviewNotes[application.id]
                )}
                disabled={processingId === application.id}
                variant="destructive"
                size="sm"
                className="flex-1"
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
              <Button
                onClick={() => handleApplicationReview(
                  application.id, 
                  'approved', 
                  reviewNotes[application.id]
                )}
                disabled={processingId === application.id}
                size="sm"
                className="flex-1"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {processingId === application.id ? 'Processing...' : 'Approve'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const pendingApplications = applications.filter(app => app.status === 'pending');
  const reviewedApplications = applications.filter(app => app.status !== 'pending');

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse text-center text-muted-foreground">
            Loading applications...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Community Membership Applications</CardTitle>
          <p className="text-sm text-muted-foreground">
            Review and manage membership applications for {communityName}
          </p>
        </CardHeader>
      </Card>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pending ({pendingApplications.length})
          </TabsTrigger>
          <TabsTrigger value="reviewed" className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Reviewed ({reviewedApplications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingApplications.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No Pending Applications</h3>
                <p className="text-muted-foreground">
                  There are currently no pending membership applications to review.
                </p>
              </CardContent>
            </Card>
          ) : (
            pendingApplications.map(renderApplicationCard)
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="space-y-4">
          {reviewedApplications.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No Reviewed Applications</h3>
                <p className="text-muted-foreground">
                  Processed applications will appear here once you start reviewing them.
                </p>
              </CardContent>
            </Card>
          ) : (
            reviewedApplications.map(renderApplicationCard)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunityModerationPanel;
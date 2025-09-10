import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Building, Plus, ExternalLink, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface BrandValidationRequest {
  id: string;
  brand_name: string;
  brand_description: string;
  website_url: string;
  status: 'pending' | 'voting' | 'approved' | 'rejected';
  created_at: string;
  proposal_id?: string;
}

interface BrandValidationWorkflowProps {
  communityId: string;
  isManager: boolean;
}

const BrandValidationWorkflow: React.FC<BrandValidationWorkflowProps> = ({
  communityId,
  isManager
}) => {
  const [requests, setRequests] = useState<BrandValidationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    brandName: '',
    brandDescription: '',
    websiteUrl: '',
    businessId: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Using mock data until database migration is complete
    setRequests([
      {
        id: '1',
        brand_name: 'EcoClean Solutions',
        brand_description: 'Sustainable cleaning products using biodegradable ingredients',
        website_url: 'https://ecocleansolutions.com',
        status: 'pending',
        created_at: new Date().toISOString()
      },
      {
        id: '2', 
        brand_name: 'Green Energy Co',
        brand_description: 'Renewable energy solutions for small businesses',
        website_url: 'https://greenenergy.co',
        status: 'voting',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        proposal_id: 'proposal-1'
      }
    ]);
    setLoading(false);
  }, [communityId]);

  const handleSubmitRequest = async () => {
    if (!user || !formData.brandName.trim()) return;

    setSubmitting(true);
    
    // Mock submission - will implement with real database once migration is complete
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: 'Request submitted!',
      description: 'Your brand validation request has been submitted for community review.'
    });

    setFormData({
      brandName: '',
      brandDescription: '',
      websiteUrl: '',
      businessId: ''
    });
    setShowForm(false);
    setSubmitting(false);
  };

  const createVotingProposal = async (requestId: string, brandName: string) => {
    if (!user) return;

    // Mock implementation until database tables are available
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: 'Voting started!',
      description: 'Community voting has been initiated for this brand validation request.'
    });

    // Update local mock data
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'voting' as const, proposal_id: 'mock-proposal-id' }
        : req
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'voting':
        return <FileText className="h-4 w-4 text-blue-500" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'voting':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse text-muted-foreground">Loading validation requests...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Brand Validation Workflow</h3>
          <p className="text-sm text-muted-foreground">
            Community-driven brand validation and certification process
          </p>
        </div>
        
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Request Validation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Request Brand Validation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Brand Name</label>
                <Input
                  placeholder="Enter brand name"
                  value={formData.brandName}
                  onChange={(e) => setFormData(prev => ({ ...prev, brandName: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Brand Description</label>
                <Textarea
                  placeholder="Describe the brand and its sustainability practices..."
                  value={formData.brandDescription}
                  onChange={(e) => setFormData(prev => ({ ...prev, brandDescription: e.target.value }))}
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Website URL (optional)</label>
                <Input
                  placeholder="https://example.com"
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, websiteUrl: e.target.value }))}
                />
              </div>
              
              <div className="flex gap-2">
                <Button
                  onClick={handleSubmitRequest}
                  disabled={!formData.brandName.trim() || submitting}
                  className="flex-1"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Validation Requests */}
      <div className="space-y-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No brand validation requests yet.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Submit a request to start the community validation process.
              </p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      {request.brand_name}
                    </CardTitle>
                    {request.brand_description && (
                      <p className="text-sm text-muted-foreground">
                        {request.brand_description}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(request.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(request.status)}
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </div>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Submitted {new Date(request.created_at).toLocaleDateString()}</span>
                  {request.website_url && (
                    <a
                      href={request.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-primary hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Visit Website
                    </a>
                  )}
                </div>
                
                {/* Actions for managers */}
                {isManager && request.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => createVotingProposal(request.id, request.brand_name)}
                    >
                      Start Community Vote
                    </Button>
                  </div>
                )}
                
                {request.proposal_id && request.status === 'voting' && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      🗳️ Community voting is active for this brand validation request.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default BrandValidationWorkflow;
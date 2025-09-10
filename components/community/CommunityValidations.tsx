import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, MapPin, ExternalLink, CheckCircle, Clock, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Validation {
  id: string;
  businessName: string;
  businessLogo?: string;
  location: string;
  validatedDate: string;
  status: 'validated' | 'pending' | 'rejected';
  score: number;
  validatedBy: string;
  certificateUrl?: string;
  description: string;
}

interface CommunityValidationsProps {
  certificationId: string;
}

const CommunityValidations: React.FC<CommunityValidationsProps> = ({ certificationId }) => {
  const [validations, setValidations] = useState<Validation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'validated' | 'pending' | 'rejected'>('all');

  useEffect(() => {
    const fetchValidations = async () => {
      try {
        // Fetch business certifications for this certification
        const { data: businessCerts } = await supabase
          .from('business_certifications')
          .select(`
            id,
            verified_at,
            certificate_url,
            business_locations!inner(
              id,
              name,
              logo_url,
              address,
              description
            )
          `)
          .eq('certification_id', certificationId);

        // Fetch applications for more detailed info
        const { data: applications } = await supabase
          .from('certification_applications')
          .select(`
            id,
            status,
            score,
            reviewed_at,
            profiles!inner(
              full_name
            ),
            business_locations!inner(
              name,
              logo_url,
              address,
              description
            )
          `)
          .eq('certification_id', certificationId);

        const validationsList: Validation[] = [];

        // Process business certifications (validated ones)
        businessCerts?.forEach((cert: any) => {
          validationsList.push({
            id: cert.id,
            businessName: cert.business_locations.name,
            businessLogo: cert.business_locations.logo_url,
            location: cert.business_locations.address || 'Location not specified',
            validatedDate: cert.verified_at || new Date().toISOString(),
            status: 'validated',
            score: 85, // Mock score
            validatedBy: 'Community Validators',
            certificateUrl: cert.certificate_url,
            description: cert.business_locations.description || 'Committed to sustainable practices'
          });
        });

        // Process applications (pending/rejected)
        applications?.forEach((app: any) => {
          if (app.status !== 'approved') { // approved ones are already in business_certifications
            validationsList.push({
              id: app.id,
              businessName: app.business_locations?.name || 'Business Application',
              businessLogo: app.business_locations?.logo_url,
              location: app.business_locations?.address || 'Location not specified',
              validatedDate: app.reviewed_at || new Date().toISOString(),
              status: app.status === 'pending' ? 'pending' : 'rejected',
              score: app.score || 0,
              validatedBy: app.profiles?.full_name || 'Community Validators',
              description: app.business_locations?.description || 'Seeking community validation'
            });
          }
        });

        // Add some mock data for demonstration
        const mockValidations: Validation[] = [
          {
            id: 'mock-1',
            businessName: 'EcoBean Café',
            location: 'Downtown Portland',
            validatedDate: '2024-01-15T00:00:00Z',
            status: 'validated',
            score: 92,
            validatedBy: 'Sarah Chen',
            description: 'Zero-waste coffee shop with local sourcing and composting program'
          },
          {
            id: 'mock-2',
            businessName: 'GreenTech Solutions',
            location: 'Austin, TX',
            validatedDate: '2024-01-20T00:00:00Z',
            status: 'pending',
            score: 78,
            validatedBy: 'Pending Review',
            description: 'Tech company implementing comprehensive sustainability measures'
          },
          {
            id: 'mock-3',
            businessName: 'Circular Goods Store',
            location: 'San Francisco, CA',
            validatedDate: '2024-01-10T00:00:00Z',
            status: 'validated',
            score: 88,
            validatedBy: 'Dr. Emily Watson',
            description: 'Retail store specializing in circular economy products'
          }
        ];

        setValidations([...validationsList, ...mockValidations]);
      } catch (error) {
        console.error('Error fetching validations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchValidations();
  }, [certificationId]);

  const getStatusIcon = (status: Validation['status']) => {
    switch (status) {
      case 'validated':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = (status: Validation['status']) => {
    switch (status) {
      case 'validated':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const filteredValidations = validations.filter(validation => 
    filter === 'all' || validation.status === filter
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <Card className="border-border">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-300 rounded-lg"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-300 rounded w-32"></div>
                  <div className="h-3 bg-gray-300 rounded w-48"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Brand Validations ({validations.length})</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                All
              </Button>
              <Button
                variant={filter === 'validated' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('validated')}
              >
                Validated
              </Button>
              <Button
                variant={filter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('pending')}
              >
                Pending
              </Button>
              <Button
                variant={filter === 'rejected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('rejected')}
              >
                Rejected
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredValidations.map((validation) => (
              <div
                key={validation.id}
                className="flex items-start justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-lg border border-border bg-background overflow-hidden shrink-0">
                    {validation.businessLogo ? (
                      <img 
                        src={validation.businessLogo} 
                        alt={`${validation.businessName} logo`} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-muted-foreground font-semibold">
                        {validation.businessName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{validation.businessName}</h4>
                      {getStatusIcon(validation.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{validation.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{validation.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(validation.validatedDate).toLocaleDateString()}</span>
                      </div>
                      <div>
                        Validated by: {validation.validatedBy}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <div className={`text-lg font-bold ${getScoreColor(validation.score)}`}>
                      {validation.score}/100
                    </div>
                    <div className="text-xs text-muted-foreground">Score</div>
                  </div>
                  <Badge variant="outline" className={getStatusColor(validation.status)}>
                    {validation.status}
                  </Badge>
                  {validation.certificateUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(validation.certificateUrl, '_blank')}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Certificate
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {filteredValidations.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {filter === 'all' 
                  ? 'No validations found for this community yet.' 
                  : `No ${filter} validations found.`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Validation Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Validated</p>
                <p className="text-2xl font-bold text-green-600">
                  {validations.filter(v => v.status === 'validated').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {validations.filter(v => v.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Score</p>
                <p className="text-2xl font-bold">
                  {validations.length > 0 
                    ? Math.round(validations.reduce((acc, v) => acc + v.score, 0) / validations.length)
                    : 0}
                </p>
              </div>
              <Badge variant="outline" className="text-lg">
                /100
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CommunityValidations;
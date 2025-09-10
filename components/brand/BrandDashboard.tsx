import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Users, 
  Shield,
  ArrowRight,
  Star,
  AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Community {
  id: string;
  name: string;
  memberCount: number;
  focus: string;
  demographics: string;
  validationPrice: number;
  premiumPrice: number;
  requirements: string[];
  successStories: number;
  partnershipStatus: 'available' | 'pending' | 'active';
  complianceStatus: 'compliant' | 'warning' | 'non-compliant';
}

interface ValidationRequest {
  id: string;
  communityName: string;
  status: 'pending' | 'in-review' | 'approved' | 'rejected';
  submittedAt: string;
  estimatedResponse: string;
}

const BrandDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Mock data - would come from API
  const communities: Community[] = [
    {
      id: '1',
      name: 'Local Circularity',
      memberCount: 1247,
      focus: 'Circular economy and waste reduction',
      demographics: '65% urban professionals, 35% eco-conscious families',
      validationPrice: 0,
      premiumPrice: 299,
      requirements: ['Waste audit', 'Circular practices documentation', 'Community impact plan'],
      successStories: 23,
      partnershipStatus: 'available',
      complianceStatus: 'compliant'
    },
    {
      id: '2', 
      name: 'Carbon Neutral Business',
      memberCount: 892,
      focus: 'Net-zero carbon emissions',
      demographics: '80% business owners, 20% sustainability managers',
      validationPrice: 0,
      premiumPrice: 499,
      requirements: ['Carbon assessment', 'Reduction plan', 'Offset verification'],
      successStories: 18,
      partnershipStatus: 'pending',
      complianceStatus: 'warning'
    },
    {
      id: '3',
      name: 'Fair Trade Plus',
      memberCount: 1456,
      focus: 'Ethical sourcing and fair labor',
      demographics: '70% conscious consumers, 30% business professionals', 
      validationPrice: 0,
      premiumPrice: 399,
      requirements: ['Supply chain audit', 'Fair labor certification', 'Impact reporting'],
      successStories: 31,
      partnershipStatus: 'active',
      complianceStatus: 'compliant'
    }
  ];

  const validationRequests: ValidationRequest[] = [
    {
      id: '1',
      communityName: 'Local Circularity',
      status: 'in-review',
      submittedAt: '2024-01-15',
      estimatedResponse: '2024-01-22'
    },
    {
      id: '2',
      communityName: 'Carbon Neutral Business', 
      status: 'pending',
      submittedAt: '2024-01-18',
      estimatedResponse: '2024-01-25'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'non-compliant': return 'bg-red-500';
      case 'approved': return 'bg-green-500';
      case 'in-review': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      case 'active': return 'bg-green-500';
      default: return 'bg-gray-50 dark:bg-gray-8000';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'non-compliant': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Partnerships</p>
                <p className="text-3xl font-bold text-foreground">3</p>
              </div>
              <Building2 className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Validations</p>
                <p className="text-3xl font-bold text-foreground">2</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Community Reach</p>
                <p className="text-3xl font-bold text-foreground">3.6K</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compliance Score</p>
                <p className="text-3xl font-bold text-foreground">92%</p>
              </div>
              <Shield className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Validation Requests */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Clock className="w-5 h-5" />
            Current Validation Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {validationRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(request.status)}`} />
                  <div>
                    <p className="font-medium text-foreground">{request.communityName}</p>
                    <p className="text-sm text-muted-foreground">
                      Submitted: {request.submittedAt} • Expected: {request.estimatedResponse}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {request.status.replace('-', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Available Communities */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-foreground">
            <span className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Partnership Opportunities
            </span>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/certifications')}
            >
              View All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {communities.map((community) => (
              <div key={community.id} className="p-6 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">{community.name}</h3>
                      <Badge 
                        variant="secondary" 
                        className={`flex items-center gap-1 ${getStatusColor(community.complianceStatus)} text-white`}
                      >
                        {getStatusIcon(community.complianceStatus)}
                        {community.complianceStatus}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-2">{community.focus}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {community.memberCount.toLocaleString()} members
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        {community.successStories} success stories
                      </span>
                    </div>
                  </div>
                  <Badge 
                    variant={community.partnershipStatus === 'active' ? 'default' : 'secondary'}
                    className="capitalize"
                  >
                    {community.partnershipStatus}
                  </Badge>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">Member Demographics</p>
                    <p className="text-sm text-muted-foreground">{community.demographics}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">Key Requirements</p>
                    <ul className="text-sm text-muted-foreground">
                      {community.requirements.slice(0, 2).map((req, idx) => (
                        <li key={idx}>• {req}</li>
                      ))}
                      {community.requirements.length > 2 && (
                        <li>• +{community.requirements.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-500">FREE</p>
                      <p className="text-xs text-muted-foreground">Validation</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary">${community.premiumPrice}</p>
                      <p className="text-xs text-muted-foreground">Premium Access</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                    {community.partnershipStatus === 'available' && (
                      <>
                        <Button size="sm" variant="secondary">
                          Request Validation
                        </Button>
                        <Button size="sm" className="bg-primary hover:bg-primary/90">
                          Buy Premium
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BrandDashboard;
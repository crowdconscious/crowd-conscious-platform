import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Star, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle, 
  Clock,
  DollarSign
} from 'lucide-react';

interface BrandCommunityCardProps {
  community: {
    id: string;
    name: string;
    description: string;
    memberCount: number;
    focus: string;
    demographics: string;
    validationPrice: number;
    premiumPrice: number;
    requirements: string[];
    successStories: {
      count: number;
      examples: Array<{
        brandName: string;
        impact: string;
        metric: string;
      }>;
    };
    partnershipStatus: 'available' | 'pending' | 'active';
    complianceStatus: 'compliant' | 'warning' | 'non-compliant';
    validationProcess: {
      steps: string[];
      timeline: string;
      requirements: string[];
    };
  };
  onRequestValidation: (communityId: string) => void;
  onBuyPremium: (communityId: string) => void;
  onViewDetails: (communityId: string) => void;
}

const BrandCommunityCard: React.FC<BrandCommunityCardProps> = ({
  community,
  onRequestValidation,
  onBuyPremium,
  onViewDetails
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500'; 
      case 'non-compliant': return 'bg-red-500';
      case 'active': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-50 dark:bg-gray-8000';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle className="w-4 h-4" />;
      case 'active': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <Card className="bg-card border-border hover:shadow-lg transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <CardTitle className="text-xl text-foreground">{community.name}</CardTitle>
              <Badge 
                variant="secondary"
                className={`flex items-center gap-1 ${getStatusColor(community.partnershipStatus)} text-white`}
              >
                {getStatusIcon(community.partnershipStatus)}
                {community.partnershipStatus}
              </Badge>
            </div>
            <p className="text-muted-foreground">{community.description}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Community Stats */}
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{community.memberCount.toLocaleString()} members</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Star className="w-4 h-4" />
            <span>{community.successStories.count} success stories</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <TrendingUp className="w-4 h-4" />
            <span>{community.focus}</span>
          </div>
        </div>

        {/* Demographics */}
        <div>
          <h4 className="font-semibold text-foreground mb-2">Member Demographics</h4>
          <p className="text-sm text-muted-foreground">{community.demographics}</p>
        </div>

        {/* Validation Process */}
        <div>
          <h4 className="font-semibold text-foreground mb-2">Validation Process</h4>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              <strong>Timeline:</strong> {community.validationProcess.timeline}
            </p>
            <div>
              <p className="text-sm font-medium text-foreground mb-1">Key Steps:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {community.validationProcess.steps.slice(0, 3).map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Success Stories */}
        <div>
          <h4 className="font-semibold text-foreground mb-2">Success Stories</h4>
          <div className="space-y-2">
            {community.successStories.examples.slice(0, 2).map((story, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">{story.brandName}</p>
                    <p className="text-sm text-muted-foreground">{story.impact}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {story.metric}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="flex items-center gap-1 text-green-500">
                <CheckCircle className="w-4 h-4" />
                <span className="font-bold">FREE</span>
              </div>
              <p className="text-xs text-muted-foreground">Basic Validation</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-primary">
                <DollarSign className="w-4 h-4" />
                <span className="font-bold">{community.premiumPrice}</span>
              </div>
              <p className="text-xs text-muted-foreground">Premium Access</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onViewDetails(community.id)}
          >
            View Details
          </Button>
          {community.partnershipStatus === 'available' && (
            <>
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => onRequestValidation(community.id)}
              >
                Request Validation
              </Button>
              <Button 
                size="sm"
                className="bg-primary hover:bg-primary/90"
                onClick={() => onBuyPremium(community.id)}
              >
                Buy Premium
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </>
          )}
          {community.partnershipStatus === 'pending' && (
            <Button variant="secondary" size="sm" disabled>
              Validation Pending
            </Button>
          )}
          {community.partnershipStatus === 'active' && (
            <Button variant="default" size="sm">
              Manage Partnership
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BrandCommunityCard;
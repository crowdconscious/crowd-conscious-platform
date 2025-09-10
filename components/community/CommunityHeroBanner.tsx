import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Users, Shield, Clock } from 'lucide-react';

interface CommunityHeroBannerProps {
  name: string;
  description: string | null;
  iconUrl: string | null;
  memberCount: number;
  status: 'open' | 'application' | 'closed';
  isMember: boolean;
  onJoinCommunity: () => void;
  onShare: () => void;
}

const CommunityHeroBanner: React.FC<CommunityHeroBannerProps> = ({ 
  name, 
  description, 
  iconUrl, 
  memberCount,
  status,
  isMember,
  onJoinCommunity, 
  onShare 
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'open':
        return <Users className="w-4 h-4" />;
      case 'application':
        return <Shield className="w-4 h-4" />;
      case 'closed':
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'open':
        return 'bg-green-600 text-white';
      case 'application':
        return 'bg-yellow-600 text-white';
      case 'closed':
        return 'bg-red-600 text-white';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'open':
        return 'Open Community';
      case 'application':
        return 'Application Required';
      case 'closed':
        return 'Closed Community';
    }
  };

  const getJoinButtonText = () => {
    if (isMember) return 'Member';
    switch (status) {
      case 'open':
        return 'Join Community';
      case 'application':
        return 'Apply to Join';
      case 'closed':
        return 'Community Closed';
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-10 relative">
        <Card className="bg-muted/10 border-border">
          <CardContent className="p-6 md:p-8">
            <div className="grid md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg border border-border bg-background overflow-hidden shrink-0">
                  {iconUrl ? (
                    <img src={iconUrl} alt={`${name} icon`} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-muted-foreground">{name.charAt(0)}</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{name}</h1>
                    <Badge className={getStatusColor()}>
                      {getStatusIcon()}
                      <span className="ml-1">{getStatusText()}</span>
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mb-3">{description || 'A community working together to validate and promote sustainable practices.'}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{memberCount} members</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex md:justify-end gap-3">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        onClick={onJoinCommunity}
                        disabled={status === 'closed' || isMember}
                        variant={isMember ? 'secondary' : 'default'}
                      >
                        {getJoinButtonText()}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isMember 
                        ? 'You are already a member of this community'
                        : status === 'open'
                        ? 'Join this community to participate in validations and governance'
                        : status === 'application'
                        ? 'Submit an application to join this community'
                        : 'This community is currently closed to new members'
                      }
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" onClick={onShare}>
                        Share
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Share this community with others who might be interested
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default CommunityHeroBanner;
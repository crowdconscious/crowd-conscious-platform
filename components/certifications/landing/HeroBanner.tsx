import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import SocialShareButton from '@/components/SocialShareButton';

interface HeroBannerProps {
  name: string;
  description: string | null;
  iconUrl: string | null;
  onPrimary: () => void;
  onShare: () => void;
}

const HeroBanner: React.FC<HeroBannerProps> = ({ name, description, iconUrl, onPrimary, onShare }) => {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-10 relative">
        <Card className="bg-muted/10 border-border">
          <CardContent className="p-6 md:p-8">
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg border border-border bg-background overflow-hidden shrink-0">
                  {iconUrl ? (
                    <img src={iconUrl} alt={`${name} icon`} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-muted-foreground">{name.charAt(0)}</div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{name}</h1>
                  <p className="text-muted-foreground mt-2">{description || 'Discover the mission, community, and impact behind this certification.'}</p>
                </div>
              </div>
              <div className="flex md:justify-end gap-3">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={onPrimary}>Earn This Certification</Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Find out how your business can meet these standards and join the movement.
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
                      Spread the word on social media and invite your community.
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

export default HeroBanner;

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { shareOnFacebook, shareOnLinkedIn, shareOnTwitter, ShareableContent } from '@/utils/socialSharing';

const SocialSharingSection: React.FC<{ shareContent: ShareableContent }> = ({ shareContent }) => {
  const content = useMemo(() => shareContent, [shareContent]);
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Help Us Grow</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">Share this certification with your network and inspire change where it matters most.</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => shareOnFacebook(content)}>Facebook</Button>
          <Button variant="outline" onClick={() => shareOnLinkedIn(content)}>LinkedIn</Button>
          <Button variant="outline" onClick={() => shareOnTwitter(content)}>X</Button>
          <Button onClick={() => navigator.clipboard.writeText(content.url)}>Copy Link</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default SocialSharingSection;

import React from 'react';
import { Button } from '@/components/ui/button';

interface ShareableLinkButtonProps {
  challengeId?: string;
  [key: string]: any;
}

const ShareableLinkButton: React.FC<ShareableLinkButtonProps> = (props) => {
  return (
    <Button variant="outline" size="sm">
      Share
    </Button>
  );
};

export default ShareableLinkButton;

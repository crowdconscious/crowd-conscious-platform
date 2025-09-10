
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { InputWithCopy } from '@/components/InputWithCopy';
import { Link, Share } from 'lucide-react';
import { useShareableLinks } from '@/hooks/useShareableLinks';
import { generateShareableUrl } from '@/utils/shareableLinks';

interface ShareableLinkButtonProps {
  contentType: 'poll' | 'event' | 'challenge';
  contentId: string;
  buttonVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  buttonSize?: "default" | "sm" | "lg" | "icon";
}

const ShareableLinkButton: React.FC<ShareableLinkButtonProps> = ({ 
  contentType, 
  contentId,
  buttonVariant = "outline",
  buttonSize = "sm"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const { createShareableLink, isLoading } = useShareableLinks();
  
  const handleCreateLink = async () => {
    // If we already have a link, just show the dialog
    if (link) {
      setIsOpen(true);
      return;
    }
    
    try {
      console.log('Creating shareable link for:', { contentType, contentId });
      
      // Only handle poll and event types for now since the hook supports these
      if (contentType === 'challenge') {
        console.log('Challenge sharing not yet implemented');
        return;
      }
      
      const result = await createShareableLink(contentType as 'poll' | 'event', contentId);
      
      if (result) {
        const publicUrl = generateShareableUrl(result.link_token);
        console.log('Generated shareable link:', publicUrl);
        setLink(publicUrl);
        setIsOpen(true);
      } else {
        console.error('Failed to create shareable link - no result returned');
      }
    } catch (error) {
      console.error('Error creating shareable link:', error);
    }
  };
  
  return (
    <>
      <Button
        variant={buttonVariant}
        size={buttonSize}
        onClick={handleCreateLink}
        disabled={isLoading || contentType === 'challenge'}
      >
        <Share className="w-4 h-4 mr-2" />
        Share
      </Button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md bg-gray-800 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">Share this {contentType}</DialogTitle>
            <DialogDescription className="text-gray-300">
              Copy the link below to share this {contentType} with anyone, even if they don't have an account.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 border rounded-md bg-gray-700 border-gray-600 my-4">
            <InputWithCopy value={link || ''} />
          </div>
          
          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (navigator.share && link) {
                  navigator.share({
                    title: `Shared ${contentType}`,
                    url: link
                  }).catch(console.error);
                }
              }}
              className="bg-gray-700 hover:bg-gray-600 text-white border-gray-600"
            >
              <Link className="w-4 h-4 mr-2" />
              Share via...
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ShareableLinkButton;

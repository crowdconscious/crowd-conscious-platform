
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { InputWithCopy } from '@/components/InputWithCopy';
import { Link, Share } from 'lucide-react';
import { useSimplifiedShareableLinks, ShareableContentType } from '@/hooks/useSimplifiedShareableLinks';

interface EnhancedShareableLinkButtonProps {
  contentType: ShareableContentType;
  contentId: string;
  buttonVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  buttonSize?: "default" | "sm" | "lg" | "icon";
  buttonText?: string;
}

const EnhancedShareableLinkButton: React.FC<EnhancedShareableLinkButtonProps> = ({ 
  contentType, 
  contentId,
  buttonVariant = "outline",
  buttonSize = "sm",
  buttonText = "Share"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const { createShareableLink, isLoading } = useSimplifiedShareableLinks();
  
  const handleCreateLink = async () => {
    if (publicUrl) {
      setIsOpen(true);
      return;
    }
    
    const result = await createShareableLink(contentType, contentId);
    
    if (result) {
      console.log('Generated shareable link:', result.public_url);
      setPublicUrl(result.public_url);
      setIsOpen(true);
    }
  };
  
  const handleNativeShare = async () => {
    if (!publicUrl) return;
    
    try {
      await navigator.share({
        title: `Shared ${contentType}`,
        url: publicUrl
      });
    } catch (error) {
      console.error('Native share failed:', error);
    }
  };
  
  return (
    <>
      <Button
        variant={buttonVariant}
        size={buttonSize}
        onClick={handleCreateLink}
        disabled={isLoading}
      >
        <Share className="w-4 h-4 mr-2" />
        {buttonText}
      </Button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this {contentType}</DialogTitle>
            <DialogDescription>
              Copy the link below to share this {contentType} with anyone, even if they don't have an account.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 border rounded-md bg-muted/50 my-4">
            <InputWithCopy value={publicUrl || ''} />
          </div>
          
          <DialogFooter className="sm:justify-start">
            {navigator.share && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleNativeShare}
              >
                <Link className="w-4 h-4 mr-2" />
                Share via...
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EnhancedShareableLinkButton;

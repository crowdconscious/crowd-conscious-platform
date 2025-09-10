
import React, { useState } from 'react';
import { Share, Twitter, Linkedin, Facebook, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { 
  shareOnTwitter, 
  shareOnLinkedIn, 
  shareOnFacebook, 
  shareViaWebAPI, 
  ShareableContent 
} from '@/utils/socialSharing';

interface SocialShareButtonProps {
  content: ShareableContent;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  showLabel?: boolean;
}

const SocialShareButton: React.FC<SocialShareButtonProps> = ({
  content,
  variant = "outline",
  size = "sm",
  showLabel = true
}) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleWebShare = async () => {
    const success = await shareViaWebAPI(content);
    if (!success) {
      // Fallback to copy URL if Web Share API not available
      handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(content.url);
      setCopied(true);
      toast({
        title: "Link Copied",
        description: "The link has been copied to your clipboard."
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy link to clipboard.",
        variant: "destructive"
      });
    }
  };

  const handleTwitterShare = () => {
    shareOnTwitter(content);
    toast({
      title: "Sharing on X",
      description: "Opening X sharing window..."
    });
  };

  const handleLinkedInShare = () => {
    shareOnLinkedIn(content);
    toast({
      title: "Sharing on LinkedIn",
      description: "Opening LinkedIn sharing window..."
    });
  };

  const handleFacebookShare = () => {
    shareOnFacebook(content);
    toast({
      title: "Sharing on Facebook",
      description: "Opening Facebook sharing window..."
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className="flex items-center gap-2">
          <Share size={14} />
          {showLabel && "Share"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {navigator.share && (
          <DropdownMenuItem onClick={handleWebShare} className="flex items-center gap-2">
            <Share size={16} />
            Share via...
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleTwitterShare} className="flex items-center gap-2">
          <Twitter size={16} />
          Share on X
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLinkedInShare} className="flex items-center gap-2">
          <Linkedin size={16} />
          Share on LinkedIn
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleFacebookShare} className="flex items-center gap-2">
          <Facebook size={16} />
          Share on Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopyLink} className="flex items-center gap-2">
          {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
          {copied ? "Copied!" : "Copy Link"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SocialShareButton;

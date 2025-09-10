
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Copy, Calendar as CalendarIcon, Link, QrCode } from 'lucide-react';
import { useSimplifiedShareableLinks, ShareableContentType } from '@/hooks/useSimplifiedShareableLinks';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ShareableLinkGeneratorProps {
  contentType: ShareableContentType;
  contentId: string;
  onLinkGenerated?: (linkToken: string) => void;
}

const ShareableLinkGenerator: React.FC<ShareableLinkGeneratorProps> = ({
  contentType,
  contentId,
  onLinkGenerated
}) => {
  const [expiresAt, setExpiresAt] = useState<Date>();
  const [customDescription, setCustomDescription] = useState('');
  const [generatedToken, setGeneratedToken] = useState<string>('');
  const [fullUrl, setFullUrl] = useState<string>('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const { createShareableLink, isLoading } = useSimplifiedShareableLinks();
  const { toast } = useToast();

  const handleGenerateLink = async () => {
    try {
      const link = await createShareableLink(contentType, contentId, expiresAt, customDescription);
      
      if (link) {
        setGeneratedToken(link.link_token);
        setFullUrl(link.public_url);
        
        if (onLinkGenerated) {
          onLinkGenerated(link.link_token);
        }
        
        toast({
          title: "Link Generated",
          description: "Your shareable link has been created successfully!",
        });
      }
    } catch (error) {
      console.error('Error generating shareable link:', error);
      toast({
        title: "Error",
        description: "Failed to generate shareable link. Please try again.",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive"
      });
    }
  };

  const generateQRCode = () => {
    if (fullUrl) {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(fullUrl)}`;
      window.open(qrUrl, '_blank');
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Link size={20} />
          <span>Generate Shareable Link</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="description">Custom Description (Optional)</Label>
          <Input
            id="description"
            value={customDescription}
            onChange={(e) => setCustomDescription(e.target.value)}
            placeholder="Add a custom description..."
            maxLength={200}
          />
        </div>

        <div className="space-y-2">
          <Label>Expiration Date (Optional)</Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !expiresAt && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {expiresAt ? format(expiresAt, "PPP") : "No expiration"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={expiresAt}
                onSelect={(date) => {
                  setExpiresAt(date);
                  setIsCalendarOpen(false);
                }}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {expiresAt && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpiresAt(undefined)}
              className="text-sm text-muted-foreground"
            >
              Clear expiration
            </Button>
          )}
        </div>

        <Button 
          onClick={handleGenerateLink}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Generating...' : 'Generate Link'}
        </Button>

        {fullUrl && (
          <div className="space-y-3 pt-4 border-t">
            <div className="space-y-2">
              <Label>Generated Link</Label>
              <div className="flex space-x-2">
                <Input
                  value={fullUrl}
                  readOnly
                  className="flex-1"
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => copyToClipboard(fullUrl)}
                >
                  <Copy size={16} />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={generateQRCode}
                >
                  <QrCode size={16} />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Link Token</Label>
              <div className="flex space-x-2">
                <Input
                  value={generatedToken}
                  readOnly
                  className="flex-1 font-mono text-sm"
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => copyToClipboard(generatedToken)}
                >
                  <Copy size={16} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ShareableLinkGenerator;

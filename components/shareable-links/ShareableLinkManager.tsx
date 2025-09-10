
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSimplifiedShareableLinks, ShareableContentType } from '@/hooks/useSimplifiedShareableLinks';
import { InputWithCopy } from '@/components/InputWithCopy';

const ShareableLinkManager: React.FC = () => {
  const [contentType, setContentType] = useState<ShareableContentType>('poll');
  const [contentId, setContentId] = useState('');
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  
  const { createShareableLink, isLoading } = useSimplifiedShareableLinks();

  const handleCreateLink = async () => {
    if (!contentId.trim()) return;
    
    const result = await createShareableLink(contentType, contentId);
    if (result) {
      setGeneratedLink(result.public_url);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Shareable Link</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Content Type</label>
          <Select value={contentType} onValueChange={(value: ShareableContentType) => setContentType(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="poll">Poll</SelectItem>
              <SelectItem value="event">Event</SelectItem>
              <SelectItem value="challenge">Challenge</SelectItem>
              <SelectItem value="post">Post</SelectItem>
              <SelectItem value="achievement">Achievement</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Content ID</label>
          <Input
            value={contentId}
            onChange={(e) => setContentId(e.target.value)}
            placeholder="Enter the content ID"
          />
        </div>
        
        <Button 
          onClick={handleCreateLink}
          disabled={isLoading || !contentId.trim()}
          className="w-full"
        >
          {isLoading ? 'Creating Link...' : 'Create Shareable Link'}
        </Button>
        
        {generatedLink && (
          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">Generated Link</label>
            <InputWithCopy value={generatedLink} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ShareableLinkManager;

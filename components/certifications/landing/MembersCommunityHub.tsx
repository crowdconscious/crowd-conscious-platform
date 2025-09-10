import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';

const MembersCommunityHub: React.FC<{ certificationId: string }> = ({ certificationId }) => {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState(0);

  const handlePlaceholder = (label: string) => () => {
    toast({ title: label, description: 'This tool will be fully wired soon. For now, this is a demo action.' });
  };

  const generateInvite = () => {
    const url = `${window.location.origin}/certifications/${certificationId}/hub?ref=${Math.random().toString(36).slice(2,8)}`;
    navigator.clipboard.writeText(url);
    setReferrals((r) => r + 1);
    toast({ title: 'Invite Link Generated', description: 'A unique invite link was copied to your clipboard.' });
  };

  const generateSocialPost = () => {
    const msg = `Proud to collaborate on this certification! Join us: ${window.location.href} #Sustainability #Community #Impact`;
    navigator.clipboard.writeText(msg);
    toast({ title: 'Social Post Generated', description: 'A templated post has been copied to your clipboard.' });
  };

  return (
    <section className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Community Collaboration Hub</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Posts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Posts</h3>
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" onClick={handlePlaceholder('Create a New Post')}>Create a New Post</Button>
                </TooltipTrigger>
                <TooltipContent>Collaboratively write updates or share best practices with the community.</TooltipContent>
              </Tooltip></TooltipProvider>
            </div>
            <p className="text-muted-foreground">No posts yet — be the first to share ideas, updates, or success stories.</p>
          </div>

          {/* Polls */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Polls</h3>
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="outline" onClick={handlePlaceholder('Create a Poll')}>Create a Poll</Button>
                </TooltipTrigger>
                <TooltipContent>Ask quick questions or launch in-depth surveys to guide our decisions.</TooltipContent>
              </Tooltip></TooltipProvider>
            </div>
            <p className="text-muted-foreground">No polls yet — start one to gather input from stakeholders.</p>
            <div className="mt-3 text-sm">Sample Poll: Should we require composting for certification? (Yes / No / Needs More Research)</div>
          </div>

          {/* Discussions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Discussions</h3>
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="outline" onClick={handlePlaceholder('Start a Discussion')}>Start a Discussion</Button>
                </TooltipTrigger>
                <TooltipContent>Post a topic, idea, or question for the community to discuss.</TooltipContent>
              </Tooltip></TooltipProvider>
            </div>
            <p className="text-muted-foreground">No discussions yet — post a topic and get the conversation started.</p>
          </div>

          {/* Invite Tool */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Bring More Voices to the Table</h3>
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" onClick={generateInvite}>Generate Invite Link</Button>
                </TooltipTrigger>
                <TooltipContent>Share a unique invite to bring in more stakeholders.</TooltipContent>
              </Tooltip></TooltipProvider>
            </div>
            <p className="text-muted-foreground">You’ve brought in {referrals} new members this month.</p>
          </div>

          {/* Social generator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Amplify Our Impact</h3>
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="outline" onClick={generateSocialPost}>Generate Social Post</Button>
                </TooltipTrigger>
                <TooltipContent>Create branded, ready-to-share social content in seconds.</TooltipContent>
              </Tooltip></TooltipProvider>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default MembersCommunityHub;

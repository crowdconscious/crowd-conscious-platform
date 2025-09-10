
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSimplifiedShareableLinks } from '@/hooks/useSimplifiedShareableLinks';
import { Link, Eye, Users, Share } from 'lucide-react';

const ShareableLinkDashboard: React.FC = () => {
  const { createShareableLink, isLoading } = useSimplifiedShareableLinks();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Link className="w-5 h-5" />
            <span>Shareable Links Dashboard</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Create and manage shareable links for your content
          </p>
          <Button 
            onClick={() => createShareableLink('poll', 'sample-id')}
            disabled={isLoading}
          >
            Create Sample Link
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShareableLinkDashboard;


import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Building } from 'lucide-react';
import { usePolls } from '@/hooks/usePolls';
import PollCard from '../PollCard';
import CreateOrganizationPoll from './CreateOrganizationPoll';

interface OrganizationPollsProps {
  businessId: string;
  businessName: string;
  canCreatePolls: boolean;
}

const OrganizationPolls: React.FC<OrganizationPollsProps> = ({ 
  businessId, 
  businessName, 
  canCreatePolls 
}) => {
  const { organizationPolls, isLoading } = usePolls(businessId);
  const [showCreatePoll, setShowCreatePoll] = useState(false);

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center">
            <Building className="w-5 h-5 mr-2 text-teal-400" />
            {businessName} Internal Polls
          </CardTitle>
          {canCreatePolls && !showCreatePoll && (
            <Button 
              onClick={() => setShowCreatePoll(true)}
              className="bg-teal-500 hover:bg-teal-600"
              size="sm"
            >
              <Plus size={16} className="mr-1" />
              Create Poll
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {showCreatePoll && (
          <div className="mb-6">
            <CreateOrganizationPoll 
              businessId={businessId}
              onClose={() => setShowCreatePoll(false)} 
            />
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-gray-700 rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-gray-600 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-600 rounded w-1/2 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-8 bg-gray-600 rounded"></div>
                  <div className="h-8 bg-gray-600 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : organizationPolls.length > 0 ? (
          <div className="space-y-4">
            {organizationPolls.map(poll => (
              <PollCard key={poll.id} poll={poll} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Building className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">
              No Organization Polls Yet
            </h3>
            <p className="text-gray-400 mb-4">
              {canCreatePolls 
                ? "Create the first internal poll for your organization members." 
                : "No internal polls have been created yet."
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OrganizationPolls;

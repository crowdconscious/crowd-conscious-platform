
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserPlus, Plus, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrganizationDashboard } from '@/hooks/useOrganizationDashboard';
import CreateOrganizationPoll from './CreateOrganizationPoll';
import OrganizationStatsCards from './OrganizationStatsCards';
import PendingRequestsDialog from './PendingRequestsDialog';
import ActivePollsDialog from './ActivePollsDialog';
import MembersDialog from './MembersDialog';

interface OrganizationDashboardProps {
  businessId: string;
  businessName: string;
}

const OrganizationDashboard: React.FC<OrganizationDashboardProps> = ({ 
  businessId, 
  businessName 
}) => {
  const navigate = useNavigate();
  const [showMembersDialog, setShowMembersDialog] = useState(false);
  const [showPendingDialog, setShowPendingDialog] = useState(false);
  const [showPollsDialog, setShowPollsDialog] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);

  const {
    stats,
    isLoading,
    pendingRequests,
    activePolls,
    handleMemberAction
  } = useOrganizationDashboard(businessId);

  if (isLoading || !stats) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-teal-400" />
              {businessName} Organization Dashboard
            </div>
            <Button 
              onClick={() => navigate('/business-admin')}
              variant="outline"
              size="sm"
              className="bg-transparent border-gray-600 hover:bg-gray-700 text-gray-300 hover:text-white"
            >
              <Eye className="w-4 h-4 mr-1" />
              Full Admin
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <OrganizationStatsCards
            stats={stats}
            onMembersClick={() => setShowMembersDialog(true)}
            onPendingClick={() => setShowPendingDialog(true)}
            onPollsClick={() => setShowPollsDialog(true)}
            onActivityClick={() => navigate('/?tab=community')}
          />

          <div className="mt-4 flex gap-2">
            <Button 
              onClick={() => setShowCreatePoll(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Create Poll
            </Button>
            <Button 
              onClick={() => navigate('/business-admin')}
              variant="outline"
              size="sm"
              className="bg-transparent border-gray-600 hover:bg-gray-700 text-gray-300 hover:text-white"
            >
              <UserPlus className="w-4 h-4 mr-1" />
              Invite Members
            </Button>
          </div>
        </CardContent>
      </Card>

      <MembersDialog
        isOpen={showMembersDialog}
        onClose={() => setShowMembersDialog(false)}
        totalMembers={stats.totalMembers}
        onViewFullManagement={() => navigate('/business-admin')}
      />

      <PendingRequestsDialog
        isOpen={showPendingDialog}
        onClose={() => setShowPendingDialog(false)}
        pendingRequests={pendingRequests}
        onMemberAction={handleMemberAction}
      />

      <ActivePollsDialog
        isOpen={showPollsDialog}
        onClose={() => setShowPollsDialog(false)}
        activePolls={activePolls}
        onCreatePoll={() => setShowCreatePoll(true)}
      />

      {showCreatePoll && (
        <CreateOrganizationPoll
          businessId={businessId}
          onClose={() => setShowCreatePoll(false)}
        />
      )}
    </>
  );
};

export default OrganizationDashboard;

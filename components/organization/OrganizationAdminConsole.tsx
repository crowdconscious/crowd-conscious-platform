
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Shield } from 'lucide-react';
import { useOrganizationManagement } from '@/hooks/useOrganizationManagement';
import { useTierSystem } from '@/hooks/useTierSystem';
import OrganizationHeader from './OrganizationHeader';
import MemberInviteForm from './MemberInviteForm';
import MemberList from './MemberList';
import PendingMembersList from './PendingMembersList';

const OrganizationAdminConsole: React.FC = () => {
  const {
    userOrganization,
    isLoadingOrg,
    canManageOrganization,
    inviteMemberMutation,
    updateMemberRoleMutation,
    removeMemberMutation,
  } = useOrganizationManagement();

  const { getTierLimits, currentTier, loading: tierLoading } = useTierSystem();
  
  // Debug logging
  console.log('OrganizationAdminConsole - currentTier:', currentTier, 'tierLoading:', tierLoading);
  
  const tierLimits = getTierLimits();

  if (isLoadingOrg || tierLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!canManageOrganization || !userOrganization) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="text-center py-12">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Access Restricted</h3>
          <p className="text-gray-300">
            You don't have permission to manage this organization or no organization was found.
          </p>
        </CardContent>
      </Card>
    );
  }

  const acceptedMembers = userOrganization.members?.filter(m => m.status === 'accepted') || [];
  const pendingMembers = userOrganization.members?.filter(m => m.status === 'pending') || [];
  const memberLimit = tierLimits.team_members || 20;

  return (
    <div className="space-y-6">
      <OrganizationHeader
        organization={userOrganization}
        currentTier={currentTier}
        acceptedMembersCount={acceptedMembers.length}
        memberLimit={memberLimit}
      />

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Users className="w-5 h-5 mr-2 text-teal-400" />
            Team Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MemberInviteForm
            inviteMemberMutation={inviteMemberMutation}
            acceptedMembersCount={acceptedMembers.length}
            memberLimit={memberLimit}
            currentTier={currentTier}
          />

          <MemberList
            members={acceptedMembers}
            title="Active Members"
            removeMemberMutation={removeMemberMutation}
          />

          <PendingMembersList
            members={pendingMembers}
            updateMemberRoleMutation={updateMemberRoleMutation}
            removeMemberMutation={removeMemberMutation}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationAdminConsole;

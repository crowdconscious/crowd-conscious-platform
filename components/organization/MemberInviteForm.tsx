
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus } from 'lucide-react';
import { UseMutationResult } from '@tanstack/react-query';

interface MemberInviteFormProps {
  inviteMemberMutation: UseMutationResult<any, any, { email: string; role: 'member' | 'admin' }, unknown>;
  acceptedMembersCount: number;
  memberLimit: number;
  currentTier: string;
}

const MemberInviteForm: React.FC<MemberInviteFormProps> = ({
  inviteMemberMutation,
  acceptedMembersCount,
  memberLimit,
  currentTier
}) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'admin'>('member');

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    await inviteMemberMutation.mutateAsync({
      email: inviteEmail,
      role: inviteRole,
    });

    setInviteEmail('');
  };

  return (
    <form onSubmit={handleInviteMember} className="mb-6 p-4 bg-gray-700 rounded-lg">
      <h4 className="text-white font-medium mb-3 flex items-center">
        <UserPlus className="w-4 h-4 mr-2" />
        Invite New Member
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          type="email"
          placeholder="Enter email address"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          className="bg-gray-800 border-gray-600 text-white"
          required
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value as 'member' | 'admin')}
          className="bg-gray-800 border-gray-600 text-white rounded-md px-3 py-2"
        >
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <Button
          type="submit"
          disabled={inviteMemberMutation.isPending || acceptedMembersCount >= memberLimit}
          className="bg-teal-600 hover:bg-teal-700"
        >
          {inviteMemberMutation.isPending ? 'Inviting...' : 'Send Invite'}
        </Button>
      </div>
      {acceptedMembersCount >= memberLimit && (
        <p className="text-yellow-400 text-sm mt-2">
          You've reached your member limit for the {currentTier} tier.
        </p>
      )}
    </form>
  );
};

export default MemberInviteForm;

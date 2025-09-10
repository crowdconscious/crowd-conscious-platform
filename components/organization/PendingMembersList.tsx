
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Check, X } from 'lucide-react';
import { UseMutationResult } from '@tanstack/react-query';

interface Member {
  id: string;
  role: string;
  status: string;
  profiles?: {
    full_name?: string;
    email?: string;
  } | null;
}

interface PendingMembersListProps {
  members: Member[];
  updateMemberRoleMutation: UseMutationResult<any, any, { memberId: string; status?: string }, unknown>;
  removeMemberMutation: UseMutationResult<any, any, string, unknown>;
}

const PendingMembersList: React.FC<PendingMembersListProps> = ({
  members,
  updateMemberRoleMutation,
  removeMemberMutation
}) => {
  if (members.length === 0) return null;

  return (
    <div className="space-y-4 mt-6">
      <h4 className="text-white font-medium">Pending Requests ({members.length})</h4>
      <div className="space-y-2">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between p-3 bg-gray-700 rounded-lg border-l-4 border-l-yellow-500"
          >
            <div className="flex items-center space-x-3">
              <Clock className="w-4 h-4 text-yellow-500" />
              <div>
                <p className="text-white font-medium">
                  {member.profiles?.full_name || 'Unknown User'}
                </p>
                <p className="text-gray-400 text-sm">
                  {member.profiles?.email || 'No email'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                Pending
              </Badge>
              <Button
                size="sm"
                onClick={() => updateMemberRoleMutation.mutate({
                  memberId: member.id,
                  status: 'accepted'
                })}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="w-3 h-3 mr-1" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => removeMemberMutation.mutate(member.id)}
                className="text-red-400 hover:text-red-300 border-red-400"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PendingMembersList;

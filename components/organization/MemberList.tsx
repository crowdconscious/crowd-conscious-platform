
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, Shield, User, Trash2 } from 'lucide-react';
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

interface MemberListProps {
  members: Member[];
  title: string;
  removeMemberMutation: UseMutationResult<any, any, string, unknown>;
}

const MemberList: React.FC<MemberListProps> = ({
  members,
  title,
  removeMemberMutation
}) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'admin':
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  if (members.length === 0) return null;

  return (
    <div className="space-y-4">
      <h4 className="text-white font-medium">{title} ({members.length})</h4>
      <div className="space-y-2">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              {getRoleIcon(member.role)}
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
              <Badge variant="outline" className="capitalize">
                {member.role}
              </Badge>
              {member.role !== 'owner' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => removeMemberMutation.mutate(member.id)}
                  className="text-red-400 hover:text-red-300 border-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemberList;

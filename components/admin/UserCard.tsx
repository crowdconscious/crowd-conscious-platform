
import React from 'react';
import { Badge } from '@/components/ui/badge';
import UserActions from './UserActions';
import { Users } from 'lucide-react';

interface UserProfile {
  id: string;
  full_name?: string;
  email?: string;
  user_type?: string;
  created_at: string;
  user_roles?: Array<{ role: string }>;
  business_members?: {
    id: string;
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'accepted' | 'declined';
    business_locations: {
      id: string;
      name: string;
    } | null;
  }[];
}

interface UserCardProps {
  user: UserProfile;
  onAssignRole: (userId: string, role: 'admin' | 'user' | 'moderator') => void;
  onRemoveRole: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  isAssignRoleLoading: boolean;
  isRemoveRoleLoading: boolean;
  isDeleteUserLoading: boolean;
}

const UserCard: React.FC<UserCardProps> = ({
  user,
  onAssignRole,
  onRemoveRole,
  onDeleteUser,
  isAssignRoleLoading,
  isRemoveRoleLoading,
  isDeleteUserLoading,
}) => {
  const currentRole = user.user_roles?.[0]?.role;
  const acceptedMemberships = user.business_members?.filter(
    (member) => member.status === 'accepted' && member.business_locations
  );

  return (
    <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700 transition-all duration-200 hover:bg-gray-750 active:scale-[0.98] touch-manipulation">
      <div className="space-y-4">
        {/* User info section - mobile optimized */}
        <div className="space-y-3">
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div className="flex flex-col space-y-2 sm:space-y-1">
              <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-3">
                <h3 className="text-lg sm:text-base font-semibold text-white truncate">
                  {user.full_name || 'Unknown User'}
                </h3>
                {currentRole && (
                  <Badge variant="outline" className="text-green-400 border-green-400 capitalize w-fit">
                    {currentRole}
                  </Badge>
                )}
              </div>
              <p className="text-gray-300 text-base sm:text-sm break-all">{user.email}</p>
            </div>
            
            {/* Actions - moved to top on mobile for better accessibility */}
            <div className="flex justify-end sm:justify-start">
              <UserActions
                userId={user.id}
                currentRole={currentRole}
                onAssignRole={onAssignRole}
                onRemoveRole={onRemoveRole}
                onDeleteUser={onDeleteUser}
                isAssignRoleLoading={isAssignRoleLoading}
                isRemoveRoleLoading={isRemoveRoleLoading}
                isDeleteUserLoading={isDeleteUserLoading}
              />
            </div>
          </div>
          
          {/* Additional user info */}
          <div className="space-y-1 text-sm text-gray-400">
            <p className="capitalize">User Type: {user.user_type || 'Free'}</p>
            <p>Joined: {new Date(user.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Organizations section - mobile optimized */}
        {acceptedMemberships && acceptedMemberships.length > 0 && (
          <div className="pt-3 border-t border-gray-700/50">
            <div className="flex items-center space-x-2 text-gray-300 mb-3">
              <Users size={16} />
              <h4 className="text-sm font-semibold">Organizations</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {acceptedMemberships.map((membership) => (
                <Badge 
                  key={membership.id} 
                  variant="secondary" 
                  className="bg-gray-700 text-gray-300 capitalize text-xs sm:text-sm px-2 py-1"
                >
                  {membership.business_locations?.name} ({membership.role})
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCard;

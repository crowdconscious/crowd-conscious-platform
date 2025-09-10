
import React from 'react';
import { Button } from '@/components/ui/button';
import { Shield, ShieldOff, UserX } from 'lucide-react';

interface UserActionsProps {
  userId: string;
  currentRole?: string;
  onAssignRole: (userId: string, role: 'admin' | 'user' | 'moderator') => void;
  onRemoveRole: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  isAssignRoleLoading: boolean;
  isRemoveRoleLoading: boolean;
  isDeleteUserLoading: boolean;
}

const UserActions: React.FC<UserActionsProps> = ({
  userId,
  currentRole,
  onAssignRole,
  onRemoveRole,
  onDeleteUser,
  isAssignRoleLoading,
  isRemoveRoleLoading,
  isDeleteUserLoading,
}) => {
  const handleDeleteUser = () => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      onDeleteUser(userId);
    }
  };

  return (
    <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
      {currentRole !== 'admin' ? (
        <Button
          onClick={() => onAssignRole(userId, 'admin')}
          disabled={isAssignRoleLoading}
          size="sm"
          className="bg-green-600 hover:bg-green-700 w-full sm:w-auto h-10 sm:h-8 text-sm touch-manipulation"
        >
          <Shield size={16} className="mr-2 sm:mr-1" />
          <span className="sm:hidden">Make Admin</span>
          <span className="hidden sm:inline">Make Admin</span>
        </Button>
      ) : (
        <Button
          onClick={() => onRemoveRole(userId)}
          disabled={isRemoveRoleLoading}
          size="sm"
          variant="outline"
          className="border-red-500 text-red-400 hover:bg-red-500/10 w-full sm:w-auto h-10 sm:h-8 text-sm touch-manipulation"
        >
          <ShieldOff size={16} className="mr-2 sm:mr-1" />
          <span className="sm:hidden">Remove Admin</span>
          <span className="hidden sm:inline">Remove Admin</span>
        </Button>
      )}
      
      <Button
        onClick={handleDeleteUser}
        disabled={isDeleteUserLoading}
        size="sm"
        variant="outline"
        className="border-red-500 text-red-400 hover:bg-red-500/10 w-full sm:w-auto h-10 sm:h-8 text-sm touch-manipulation"
      >
        <UserX size={16} className="mr-2 sm:mr-1" />
        <span className="sm:hidden">Delete User</span>
        <span className="hidden sm:inline">Delete</span>
      </Button>
    </div>
  );
};

export default UserActions;


import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import { useUserManagement } from '@/hooks/useUserManagement';
import UserCard from './UserCard';

const AdminUsers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user: currentUser } = useAuth();
  const { data: users, isLoading } = useAdminUsers();
  const { assignRoleMutation, removeRoleMutation, deleteUserMutation } = useUserManagement(currentUser?.id);

  const filteredUsers = users?.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleAssignRole = (userId: string, role: 'admin' | 'user' | 'moderator') => {
    assignRoleMutation.mutate({ userId, role });
  };

  const handleRemoveRole = (userId: string) => {
    removeRoleMutation.mutate(userId);
  };

  const handleDeleteUser = (userId: string) => {
    deleteUserMutation.mutate(userId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      {/* Mobile-optimized header */}
      <div className="space-y-4">
        <div className="flex flex-col space-y-3 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-500">User Management</h2>
          
          {/* Mobile-optimized search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white w-full text-base sm:text-sm h-12 sm:h-10"
            />
          </div>
        </div>
      </div>

      {/* Mobile-optimized user cards */}
      <div className="space-y-3 sm:space-y-4">
        {filteredUsers.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onAssignRole={handleAssignRole}
            onRemoveRole={handleRemoveRole}
            onDeleteUser={handleDeleteUser}
            isAssignRoleLoading={assignRoleMutation.isPending}
            isRemoveRoleLoading={removeRoleMutation.isPending}
            isDeleteUserLoading={deleteUserMutation.isPending}
          />
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12 px-4">
          <p className="text-gray-400 text-base sm:text-sm">No users found</p>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;

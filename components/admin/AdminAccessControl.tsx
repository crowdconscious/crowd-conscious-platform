
import React from 'react';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminAccessControlProps {
  isLoading: boolean;
  hasAccess: boolean;
  userEmail?: string;
  userId?: string;
  onNavigateHome: () => void;
}

const AdminAccessControl: React.FC<AdminAccessControlProps> = ({
  isLoading,
  hasAccess,
  userEmail,
  userId,
  onNavigateHome
}) => {
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Checking admin permissions...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-gray-400 mb-2">You don't have admin privileges to access this page.</p>
          {userId && (
            <p className="text-sm text-gray-500 mb-4">
              User ID: {userId}<br/>
              Check if this user has admin role in user_roles table
            </p>
          )}
          <Button onClick={onNavigateHome} variant="outline">
            Go Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default AdminAccessControl;

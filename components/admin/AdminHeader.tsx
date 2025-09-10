
import React from 'react';
import { ArrowLeft, Shield, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';

interface AdminHeaderProps {
  onNavigateHome: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  userEmail?: string;
}

const AdminHeader: React.FC<AdminHeaderProps> = ({
  onNavigateHome,
  mobileMenuOpen,
  setMobileMenuOpen,
  userEmail
}) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();

  const handleNavigateHome = () => {
    if (user) {
      onNavigateHome();
    } else {
      // If not logged in, redirect to landing page
      window.location.href = '/landing';
    }
  };

  return (
    <header className="bg-gray-800/90 backdrop-blur-md border-b border-gray-700 sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleNavigateHome}
              className="bg-gray-800 border-gray-600 text-gray-300 hover:text-white hover:border-green-500 p-2 hover:bg-gray-700"
            >
              <ArrowLeft size={18} />
            </Button>
            
            {isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-gray-300 hover:text-white hover:bg-gray-700"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </Button>
            )}
            
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                {isMobile ? 'Admin' : 'Admin Console'}
              </span>
            </div>
          </div>
          
          <div className="hidden sm:block text-sm text-green-400 font-medium">
            {userEmail}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;

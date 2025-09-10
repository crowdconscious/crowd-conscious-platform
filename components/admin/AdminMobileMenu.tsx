
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { LucideIcon } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface AdminMobileMenuProps {
  mobileMenuOpen: boolean;
  tabs: Tab[];
  activeTab: string;
  onTabClick: (tabId: string) => void;
  userEmail?: string;
}

const AdminMobileMenu: React.FC<AdminMobileMenuProps> = ({
  mobileMenuOpen,
  tabs,
  activeTab,
  onTabClick,
  userEmail
}) => {
  const isMobile = useIsMobile();

  if (!isMobile || !mobileMenuOpen) return null;

  return (
    <div className="border-t border-gray-700 bg-gray-800/95 backdrop-blur-md">
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => onTabClick(tab.id)}
                className={`flex flex-col items-center space-y-2 p-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-gray-700/50 text-gray-400 hover:text-green-400 hover:bg-gray-600/50'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 pt-4 border-t border-gray-700 text-center">
          <span className="text-green-400 text-sm">{userEmail}</span>
        </div>
      </div>
    </div>
  );
};

export default AdminMobileMenu;

'use client';

import Link from 'next/link';
import { useState } from 'react';
import Logo from './Logo';
import { 
  HomeIcon, 
  UsersIcon, 
  MapIcon, 
  CogIcon,
  Bars3Icon,
  XMarkIcon,
  TrophyIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { useSettings } from '@/contexts/SettingsContext';
import { useUserType } from '@/hooks/useUserType';

// Primary navigation for INDIVIDUALS (community focus)
const getIndividualNavigation = (t: (key: string) => string) => [
  { name: t('dashboard'), href: '/dashboard', icon: HomeIcon, key: 'dashboard' },
  { name: t('communities'), href: '/communities', icon: UsersIcon, key: 'communities' },
  { name: t('impact'), href: '/actions', icon: TrophyIcon, key: 'impact' },
  { name: t('map'), href: '/map', icon: MapIcon, key: 'map' },
  { name: t('profile'), href: '/profile', icon: CogIcon, key: 'profile' },
];

// Secondary navigation for BRANDS (sponsorship focus)
const getBrandNavigation = (t: (key: string) => string) => [
  { name: t('brandPortal'), href: '/brand-portal', icon: HomeIcon, key: 'brandPortal' },
  { name: 'Community Needs', href: '/brand-portal/needs', icon: UsersIcon, key: 'communityNeeds' },
  { name: t('sponsorships'), href: '/brand-portal/sponsorships', icon: MapIcon, key: 'sponsorships' },
  { name: 'Certification', href: '/brand-portal/certification', icon: CogIcon, key: 'certification' },
];

// Admin navigation for PLATFORM ADMINISTRATORS
const getAdminNavigation = (t: (key: string) => string) => [
  { name: 'Admin Dashboard', href: '/admin', icon: ShieldCheckIcon, key: 'adminDashboard' },
  { name: t('dashboard'), href: '/dashboard', icon: HomeIcon, key: 'dashboard' },
  { name: t('communities'), href: '/communities', icon: UsersIcon, key: 'communities' },
  { name: t('impact'), href: '/actions', icon: TrophyIcon, key: 'impact' },
  { name: t('map'), href: '/map', icon: MapIcon, key: 'map' },
  { name: t('profile'), href: '/profile', icon: CogIcon, key: 'profile' },
];

export default function Sidebar() {
  const { userType, loading: userTypeLoading } = useUserType();
  const { t } = useSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigation = userType === 'admin' ? getAdminNavigation(t) : 
                    userType === 'brand' ? getBrandNavigation(t) : 
                    getIndividualNavigation(t);

  // Show loading placeholder while determining user type
  if (userTypeLoading) {
    return (
      <div className="sidebar-container fixed inset-y-0 left-0 z-50 w-64">
        <div className="flex h-full flex-col">
          <div className="px-6 py-8">
            <Logo />
          </div>
          <div className="flex-1 px-6">
            <div className="animate-pulse space-y-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop sidebar only - mobile navigation handled by MobileNav component */}



      {/* Sidebar */}
      {/* Desktop sidebar - hidden on mobile where MobileNav takes over */}
      <div className="hidden md:block sidebar-container fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">


        {/* Logo */}
        <div className="flex items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <Logo size="md" showText={true} />
        </div>

        {/* Navigation */}
        <nav className="mt-8">
          <div className="px-4 space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center px-4 py-3 text-sm font-medium rounded-md hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-700 transition-colors duration-200 min-h-[44px]"
                onClick={() => {}}
              >
                <item.icon className="mr-3 h-5 w-5 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                <span className="text-gray-900 dark:text-white">{item.name}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* User section */}
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
          <Link
            href="/settings"
            className="flex items-center px-4 py-3 text-sm font-medium rounded-md hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-700 transition-colors duration-200 min-h-[44px]"
            onClick={() => setSidebarOpen(false)}
          >
            <CogIcon className="mr-3 h-5 w-5 text-gray-600 dark:text-white/70 flex-shrink-0" />
            <span className="text-gray-900 dark:text-white">{t('settings')}</span>
          </Link>
          <Link
            href="/profile"
            className="flex items-center px-4 py-3 text-sm font-medium rounded-md hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-700 transition-colors duration-200 min-h-[44px]"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="mr-3 h-8 w-8 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-white">U</span>
            </div>
            <span className="text-gray-900 dark:text-white">{userType === 'brand' ? t('brandPortal') : t('profile')}</span>
          </Link>
        </div>
      </div>
    </>
  );
}

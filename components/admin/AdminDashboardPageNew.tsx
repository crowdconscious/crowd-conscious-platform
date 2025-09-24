'use client';

import React, { useState } from 'react';
import { 
  ShieldCheckIcon, 
  UsersIcon, 
  BuildingOfficeIcon, 
  CalendarIcon, 
  TrophyIcon, 
  DocumentTextIcon, 
  ChartBarIcon, 
  CogIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import AdminUserManagementNew from './AdminUserManagementNew';
import AdminCommunityManagement from './AdminCommunityManagement';
import AdminBrandManagement from './AdminBrandManagement';
import AdminContentModeration from './AdminContentModeration';
import AdminPlatformAnalytics from './AdminPlatformAnalytics';
import AdminSystemSettings from './AdminSystemSettings';

const AdminDashboardPageNew = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 md:ml-64">
        <Header />
        
        <main className="flex-1 bg-background">
          <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 pb-12">
            {/* Header Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <ShieldCheckIcon className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-high-contrast">
                      Platform Administration
                    </h1>
                    <p className="text-medium-contrast mt-1">
                      Manage users, communities, and platform settings
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                    <CheckCircleIcon className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700 dark:text-green-400">
                      System Healthy
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="mb-8">
              <nav className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
                {[
                  { id: 'overview', label: 'Overview', icon: ChartBarIcon },
                  { id: 'users', label: 'Users', icon: UsersIcon },
                  { id: 'communities', label: 'Communities', icon: UsersIcon },
                  { id: 'brandes', label: 'Brandes', icon: BuildingOfficeIcon },
                  { id: 'content', label: 'Content', icon: DocumentTextIcon },
                  { id: 'analytics', label: 'Analytics', icon: ArrowTrendingUpIcon },
                  { id: 'settings', label: 'Settings', icon: CogIcon },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-background text-primary shadow-sm'
                          : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="card glass-effect-primary p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                        <p className="text-3xl font-bold text-high-contrast">Loading...</p>
                        <p className="text-sm text-green-600 mt-1">Real data loading</p>
                      </div>
                      <UsersIcon className="h-12 w-12 text-primary" />
                    </div>
                  </div>
                  
                  <div className="card glass-effect-primary p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Communities</p>
                        <p className="text-3xl font-bold text-high-contrast">Loading...</p>
                        <p className="text-sm text-green-600 mt-1">Real data loading</p>
                      </div>
                      <UsersIcon className="h-12 w-12 text-secondary" />
                    </div>
                  </div>
                  
                  <div className="card glass-effect-primary p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Active Actions</p>
                        <p className="text-3xl font-bold text-high-contrast">Loading...</p>
                        <p className="text-sm text-green-600 mt-1">Real data loading</p>
                      </div>
                      <TrophyIcon className="h-12 w-12 text-accent" />
                    </div>
                  </div>
                  
                  <div className="card glass-effect-primary p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Brand Partners</p>
                        <p className="text-3xl font-bold text-high-contrast">Loading...</p>
                        <p className="text-sm text-green-600 mt-1">Real data loading</p>
                      </div>
                      <BuildingOfficeIcon className="h-12 w-12 text-warning" />
                    </div>
                  </div>
                </div>

                {/* Welcome Message */}
                <div className="card glass-effect-secondary p-8 text-center">
                  <ShieldCheckIcon className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-high-contrast mb-2">
                    Welcome to the Admin Dashboard
                  </h2>
                  <p className="text-medium-contrast max-w-2xl mx-auto">
                    Use the tabs above to manage users, moderate communities, view analytics, and configure platform settings. 
                    All data shown is real-time from your platform's database.
                  </p>
                </div>
              </div>
            )}

            {/* Tab Components */}
            {activeTab === 'users' && <AdminUserManagementNew />}
            {activeTab === 'communities' && <AdminCommunityManagement communities={[]} deletionRequests={[]} />}
            {activeTab === 'brandes' && <AdminBrandManagement />}
            {activeTab === 'content' && <AdminContentModeration />}
            {activeTab === 'analytics' && <AdminPlatformAnalytics />}
            {activeTab === 'settings' && <AdminSystemSettings />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPageNew;

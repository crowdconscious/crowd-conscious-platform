'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { AlertTriangle, Eye } from 'lucide-react';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import AdminStatsOverview from './AdminStatsOverview';
import AdminUserManagementNew from './AdminUserManagementNew';
import AdminCommunityManagement from './AdminCommunityManagement';
import AdminBrandManagement from './AdminBrandManagement';
import AdminContentModeration from './AdminContentModeration';
import AdminPlatformAnalytics from './AdminPlatformAnalytics';
import AdminReports from './AdminReports';
import AdminSystemSettings from './AdminSystemSettings';

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - replace with real data from your API
  const recentActivity = [
    { id: 1, action: 'New brand registration', user: 'GreenLeaf Café', time: '2 minutes ago', type: 'brand' },
    { id: 2, action: 'Certification application submitted', user: 'EcoTech Solutions', time: '15 minutes ago', type: 'certification' },
    { id: 3, action: 'Community created', user: 'Sarah Johnson', time: '1 hour ago', type: 'community' },
    { id: 4, action: 'Flagged content reported', user: 'Multiple users', time: '2 hours ago', type: 'moderation' },
  ];

  const pendingApprovals = [
    { id: 1, type: 'Brand Verification', brand: 'Sustainable Goods Co.', submitted: '2 days ago' },
    { id: 2, type: 'Certification Application', brand: 'Green Energy Solutions', submitted: '1 day ago' },
    { id: 3, type: 'Content Review', brand: 'EcoFriendly Brands', submitted: '4 hours ago' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900 dark:text-white">
                Admin Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                System Healthy
              </Badge>
              <Button variant="outline" size="sm">
                <CogIcon className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Navigation Tabs */}
          <TabsList className="grid w-full grid-cols-7 lg:w-fit lg:grid-cols-7">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <ChartBarIcon className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <UsersIcon className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="communities" className="flex items-center gap-2">
              <UsersIcon className="h-4 w-4" />
              Communities
            </TabsTrigger>
            <TabsTrigger value="brands" className="flex items-center gap-2">
              <BuildingOfficeIcon className="h-4 w-4" />
              Brands
            </TabsTrigger>
            <TabsTrigger value="moderation" className="flex items-center gap-2">
              <ExclamationTriangleIcon className="h-4 w-4" />
              Community Moderation
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <ArrowTrendingUpIcon className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <DocumentTextIcon className="h-4 w-4" />
              Reports
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <AdminStatsOverview />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClockIcon className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>
                    Latest platform activity and events
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 dark:bg-gray-800">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${
                            activity.type === 'brand' ? 'bg-blue-100 text-blue-600' :
                            activity.type === 'certification' ? 'bg-green-100 text-green-600' :
                            activity.type === 'community' ? 'bg-purple-100 text-purple-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {activity.type === 'brand' && <BuildingOfficeIcon className="h-4 w-4" />}
                            {activity.type === 'certification' && <TrophyIcon className="h-4 w-4" />}
                            {activity.type === 'community' && <UsersIcon className="h-4 w-4" />}
                            {activity.type === 'moderation' && <ExclamationTriangleIcon className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {activity.action}
                            </p>
                            <p className="text-sm text-medium-contrast">
                              {activity.user}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm text-medium-contrast">
                          {activity.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Pending Approvals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Pending Approvals
                  </CardTitle>
                  <CardDescription>
                    Items requiring admin attention
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {pendingApprovals.map((approval) => (
                      <div key={approval.id} className="flex items-center justify-between p-3 rounded-lg border border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {approval.type}
                          </p>
                          <p className="text-sm text-medium-contrast">
                            {approval.brand} • {approval.submitted}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3 mr-1" />
                            Review
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users">
            <AdminUserManagementNew />
          </TabsContent>

          {/* Community Management Tab */}
          <TabsContent value="communities">
            <AdminCommunityManagement communities={[]} deletionRequests={[]} />
          </TabsContent>

          {/* Brand Management Tab */}
          <TabsContent value="brands">
            <AdminBrandManagement />
          </TabsContent>

          {/* Community Moderation Tab */}
          <TabsContent value="moderation">
            <AdminContentModeration />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <AdminPlatformAnalytics />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="reports">
            <AdminReports reportsData={{
              userGrowth: [],
              communityGrowth: [],
              needsData: [],
              activeCommunities: [],
              membershipData: [],
              communitiesBySize: [],
              flaggedContent: [],
              error: "Reports are integrated with live dashboard. Visit /admin/reports for full analytics."
            }} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

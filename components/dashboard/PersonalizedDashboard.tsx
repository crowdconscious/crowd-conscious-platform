
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboard } from '@/hooks/useDashboard';
import { useBrandMembers } from '@/hooks/useBrandMembers';
import { MapPin, Users, Award, Calendar, Building, TrendingUp, Activity, Bell } from 'lucide-react';
import QuickActionGrid from './QuickActionGrid';
import DashboardChart from './DashboardChart';
import MobileOptimizedCard from '../mobile/MobileOptimizedCard';
import SwipeableActionCard from '../mobile/SwipeableActionCard';
import { useIsMobile } from '@/hooks/use-mobile';
import { useRouter } from 'next/navigation';

interface PersonalizedDashboardProps {
  onQuickAction: (action: string) => void;
}

const PersonalizedDashboard: React.FC<PersonalizedDashboardProps> = ({
  onQuickAction
}) => {
  const { user } = useAuth();
  const router = useRouter();
  const { dashboardStats } = useDashboard();
  const { data: brandData } = useBrandMembers();
  const isMobile = useIsMobile();

  // Sample data for charts - in real app, this would come from your API
  const activityData = [
    { name: 'Mon', value: 12 },
    { name: 'Tue', value: 19 },
    { name: 'Wed', value: 8 },
    { name: 'Thu', value: 25 },
    { name: 'Fri', value: 15 },
    { name: 'Sat', value: 22 },
    { name: 'Sun', value: 18 }
  ];

  const engagementData = [
    { name: 'Polls', value: 35 },
    { name: 'Events', value: 25 },
    { name: 'Community', value: 20 },
    { name: 'Feedback', value: 20 }
  ];

  const quickActions = [
    {
      id: 'add-brand',
      title: 'Add Brand',
      description: 'Register new location',
      icon: Building,
      color: 'bg-blue-500',
      action: () => onQuickAction('add-brand')
    },
    {
      id: 'create-poll',
      title: 'Create Poll',
      description: 'Engage community',
      icon: Users,
      color: 'bg-green-500',
      action: () => onQuickAction('create-poll')
    },
    {
      id: 'apply-cert',
      title: 'Get Certified',
      description: 'Apply for certification',
      icon: Award,
      color: 'bg-yellow-500',
      action: () => onQuickAction('certification'),
      badge: brandData?.brand ? undefined : '!'
    },
    {
      id: 'view-map',
      title: 'Explore Map',
      description: 'Find conscious brandes',
      icon: MapPin,
      color: 'bg-purple-500',
      action: () => router.push('/?tab=map')
    }
  ];

  const recentActivities = [
    {
      title: 'New Poll Created',
      subtitle: 'Community engagement poll',
      actions: [
        { label: 'View', action: () => router.push('/?tab=community') },
        { label: 'Share', action: () => {} }
      ]
    },
    {
      title: 'Brand Approved',
      subtitle: 'Your location is now live',
      actions: [
        { label: 'View', action: () => router.push('/?tab=map') },
        { label: 'Edit', action: () => {} }
      ]
    }
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Personalized Greeting */}
      <MobileOptimizedCard title={`${getGreeting()}, ${user?.email?.split('@')[0]}!`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-300 text-sm">
              {brandData?.brand 
                ? `Managing ${brandData.brand.name}`
                : 'Welcome to your conscious brand hub'
              }
            </p>
            <div className="flex items-center mt-2 space-x-4">
              <div className="flex items-center text-green-400 text-sm">
                <TrendingUp size={16} className="mr-1" />
                <span>Growing</span>
              </div>
              <div className="flex items-center text-blue-400 text-sm">
                <Activity size={16} className="mr-1" />
                <span>Active</span>
              </div>
            </div>
          </div>
          <Bell className="text-gray-400" size={20} />
        </div>
      </MobileOptimizedCard>

      {/* Quick Actions */}
      <MobileOptimizedCard title="Quick Actions">
        <QuickActionGrid actions={quickActions} />
      </MobileOptimizedCard>

      {/* Analytics Charts */}
      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <DashboardChart
          title="Weekly Activity"
          data={activityData}
          type="line"
          color="#10b981"
        />
        <DashboardChart
          title="Engagement Distribution"
          data={engagementData}
          type="pie"
        />
      </div>

      {/* Recent Activities - Mobile Optimized */}
      <MobileOptimizedCard title="Recent Activity">
        <div className="space-y-3">
          {recentActivities.map((activity, index) => (
            <SwipeableActionCard
              key={index}
              title={activity.title}
              subtitle={activity.subtitle}
              actions={activity.actions}
            />
          ))}
        </div>
      </MobileOptimizedCard>

      {/* Stats Overview - Mobile Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { 
            title: 'Brandes', 
            value: dashboardStats?.totalBrandes || 0, 
            icon: Building, 
            color: 'text-blue-400',
            change: '+5%'
          },
          { 
            title: 'Community', 
            value: dashboardStats?.totalUsers || 0, 
            icon: Users, 
            color: 'text-green-400',
            change: '+12%'
          },
          { 
            title: 'Certifications', 
            value: dashboardStats?.totalCertifications || 0, 
            icon: Award, 
            color: 'text-yellow-400',
            change: '+8%'
          },
          { 
            title: 'Events', 
            value: dashboardStats?.totalEvents || 0, 
            icon: Calendar, 
            color: 'text-purple-400',
            change: '+15%'
          }
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <MobileOptimizedCard 
              key={stat.title} 
              title={stat.title}
              compact={isMobile}
              className="hover:bg-gray-750 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="text-green-400 text-xs mt-1">
                    {stat.change}
                  </div>
                </div>
                <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`} />
              </div>
            </MobileOptimizedCard>
          );
        })}
      </div>
    </div>
  );
};

export default PersonalizedDashboard;

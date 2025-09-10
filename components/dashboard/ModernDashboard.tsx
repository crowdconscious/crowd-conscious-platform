import React, { useState } from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import { useTierSystem } from '@/hooks/useTierSystem';
import { useAuth } from '@/contexts/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { 
  getImpactScore, 
  getEngagementLevel, 
  generateQuickActions, 
  generateStatsCards 
} from './utils/dashboardUtils';
import ModernWelcomeSection from './ModernWelcomeSection';
import ModernStatsOverview from './ModernStatsOverview';
import ModernQuickActions from './ModernQuickActions';
import ModernRecentActivity from './ModernRecentActivity';
import ResponsiveContainer from '@/components/mobile/ResponsiveContainer';

interface ModernDashboardProps {
  onQuickAction?: (action: string) => void;
  recentActivities?: any[];
}

const ModernDashboard: React.FC<ModernDashboardProps> = ({
  onQuickAction,
  recentActivities = []
}) => {
  const { user } = useAuth();
  const { dashboardStats, isPro, isLoading } = useDashboard();
  const { currentTier, getTierLimits, getCurrentUsage, loading } = useTierSystem();
  const isMobile = useIsMobile();

  const tierLimits = getTierLimits();
  const impactScore = getImpactScore(dashboardStats, isPro);
  const engagement = getEngagementLevel(impactScore);
  const quickActions = generateQuickActions(isPro);
  
  const statsCards = generateStatsCards(
    dashboardStats,
    isPro,
    impactScore,
    engagement,
    tierLimits,
    getCurrentUsage
  );

  if (isLoading || loading) {
    return (
      <ResponsiveContainer>
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </ResponsiveContainer>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-start via-background to-background-end">
      <ResponsiveContainer maxWidth="7xl" className="space-y-8 pb-20 sm:pb-8">
        {/* Welcome Section */}
        <ModernWelcomeSection 
          engagement={engagement}
          impactScore={impactScore}
        />

        {/* Stats Overview */}
        <ModernStatsOverview 
          impactScore={impactScore}
          stats={statsCards}
          isPro={isPro}
        />

        {/* Quick Actions */}
        <ModernQuickActions 
          quickActions={quickActions}
          onQuickAction={onQuickAction}
        />

        {/* Recent Activity */}
        <ModernRecentActivity 
          activities={recentActivities}
          isLoading={false}
        />
      </ResponsiveContainer>
    </div>
  );
};

export default ModernDashboard;
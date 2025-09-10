
import React from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import { useTierSystem } from '@/hooks/useTierSystem';
import DashboardHeader from './DashboardHeader';
import ImpactStatsGrid from './ImpactStatsGrid';
import InsightsPanel from './InsightsPanel';
import QuickActionsGrid from './QuickActionsGrid';
import { 
  getImpactScore, 
  getEngagementLevel, 
  generateQuickActions, 
  generateStatsCards 
} from './utils/dashboardUtils';

interface EnhancedPersonalizedDashboardProps {
  onQuickAction?: (action: string) => void;
}

const EnhancedPersonalizedDashboard: React.FC<EnhancedPersonalizedDashboardProps> = ({
  onQuickAction
}) => {
  const { dashboardStats, isPro } = useDashboard();
  const { currentTier, getTierLimits, getCurrentUsage, loading } = useTierSystem();

  // Debug logging
  console.log('Dashboard - currentTier:', currentTier, 'isPro:', isPro, 'loading:', loading);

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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader 
        engagement={engagement}
        currentTier={currentTier}
      />

      <ImpactStatsGrid statsCards={statsCards} />

      <InsightsPanel 
        dashboardStats={dashboardStats}
        isPro={isPro}
      />

      <QuickActionsGrid 
        quickActions={quickActions}
        onQuickAction={onQuickAction}
      />
    </div>
  );
};

export default EnhancedPersonalizedDashboard;

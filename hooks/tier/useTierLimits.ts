
import { TierFeature, TierLimits, UsageInfo } from '@/types/tier';

export const useTierLimits = (tierFeatures: TierFeature[], currentTier: string, usage: UsageInfo[]) => {
  // Get tier limits for current user
  const getTierLimits = (): TierLimits => {
    const currentTierFeatures = tierFeatures.filter(f => f.tier === currentTier);
    
    return {
      polls_per_month: currentTierFeatures.find(f => f.feature_name === 'polls_per_month')?.feature_limit || null,
      events_per_month: currentTierFeatures.find(f => f.feature_name === 'events_per_month')?.feature_limit || null,
      business_locations: currentTierFeatures.find(f => f.feature_name === 'business_locations')?.feature_limit || null,
      team_members: currentTierFeatures.find(f => f.feature_name === 'team_members')?.feature_limit || null,
      certification_applications: currentTierFeatures.find(f => f.feature_name === 'certification_applications')?.feature_limit || null,
      shareable_links: currentTierFeatures.find(f => f.feature_name === 'shareable_links')?.feature_limit || null,
      analytics_access: currentTierFeatures.find(f => f.feature_name === 'analytics_access')?.is_enabled || false,
      priority_support: currentTierFeatures.find(f => f.feature_name === 'priority_support')?.is_enabled || false,
    };
  };

  // Get current usage for a feature
  const getCurrentUsage = (featureName: string): number => {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
    const usageRecord = usage.find(u => 
      u.feature_name === featureName && 
      u.period_start.startsWith(currentMonth)
    );
    return usageRecord?.usage_count || 0;
  };

  return {
    getTierLimits,
    getCurrentUsage
  };
};

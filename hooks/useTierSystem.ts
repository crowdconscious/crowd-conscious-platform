
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type UserTier = 'free' | 'pro' | 'premium';

export interface TierLimits {
  polls: number | null;
  events: number | null;
  businesses: number | null;
  members: number | null;
  polls_per_month: number | null;
  events_per_month: number | null;
  business_locations: number | null;
  team_members: number | null;
  shareable_links: number | null;
  analytics_access: boolean;
  priority_support: boolean;
}

export const useTierSystem = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentTier, setCurrentTier] = useState<UserTier>('pro');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserTier = async () => {
      if (!user) {
        setCurrentTier('free');
        setLoading(false);
        return;
      }

      // All authenticated users are treated as 'pro' in the new free-access model
      setCurrentTier('pro');
      setLoading(false);
    };

    fetchUserTier();
  }, [user]);

  const getTierLimits = (): TierLimits => {
    switch (currentTier) {
      case 'pro':
        return {
          polls: null, // unlimited
          events: null, // unlimited
          businesses: null, // unlimited
          members: null, // unlimited
          polls_per_month: null,
          events_per_month: null,
          business_locations: null,
          team_members: null,
          shareable_links: null,
          analytics_access: true,
          priority_support: true,
        };
      case 'premium':
        return {
          polls: null, // unlimited
          events: null, // unlimited
          businesses: null, // unlimited
          members: null, // unlimited
          polls_per_month: null,
          events_per_month: null,
          business_locations: null,
          team_members: null,
          shareable_links: null,
          analytics_access: true,
          priority_support: true,
        };
      default: // free
        return {
          polls: 5,
          events: 3,
          businesses: 1,
          members: 10,
          polls_per_month: 5,
          events_per_month: 3,
          business_locations: 1,
          team_members: 10,
          shareable_links: 5,
          analytics_access: false,
          priority_support: false,
        };
    }
  };

  const getCurrentUsage = (featureName: string): number => {
    // Return mock usage data for now - always return a number
    const usage: Record<string, number> = {
      polls: 0,
      events: 0,
      businesses: 0,
      members: 0,
      polls_per_month: 0,
      events_per_month: 0,
      business_locations: 0,
      team_members: 0,
      shareable_links: 0,
    };
    
    return usage[featureName] || 0;
  };

  // Check if user can perform an action
  const canUserPerformAction = async (_featureName: string): Promise<boolean> => {
    // Auth is still required for actions, but no tier limits apply
    return !!user;
  };

  // Increment usage for a feature
  const incrementUsage = async (featureName: string) => {
    if (!user) return;
    // Mock implementation - in a real app this would update the database
    console.log(`Incrementing usage for ${featureName}`);
  };

  // Show upgrade prompt
  const showUpgradePrompt = (featureName: string) => {
    toast({
      title: "Upgrade Required",
      description: `You've reached your ${currentTier} plan limit for ${featureName.replace('_', ' ')}. Upgrade to Pro or Premium for higher limits.`,
      variant: "destructive",
    });
  };

  return {
    currentTier,
    loading,
    getTierLimits,
    getCurrentUsage,
    canUserPerformAction,
    incrementUsage,
    showUpgradePrompt,
  };
};

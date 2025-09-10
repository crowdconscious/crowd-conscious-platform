
import { useCallback } from 'react';
import { useTierSystem } from './useTierSystem';
import { UserTier } from '@/types/tier';
import { useToast } from './use-toast';

interface TierGatedFeatureProps {
  featureName: string;
  requiredTier?: UserTier;
  onSuccess?: () => void;
  onBlocked?: (currentTier: UserTier, required?: UserTier) => void;
}

export const useTierGatedFeature = ({ 
  featureName, 
  requiredTier,
  onSuccess, 
  onBlocked 
}: TierGatedFeatureProps) => {
  const { 
    canUserPerformAction, 
    incrementUsage, 
    currentTier, 
    showUpgradePrompt,
    getTierLimits,
    getCurrentUsage
  } = useTierSystem();
  
  const { toast } = useToast();

  const executeFeature = useCallback(async () => {
    // Check tier requirement first if specified
    if (requiredTier) {
      const tierOrder = { 'free': 0, 'pro': 1, 'premium': 2 };
      if (tierOrder[currentTier] < tierOrder[requiredTier]) {
        if (onBlocked) {
          onBlocked(currentTier, requiredTier);
        } else {
          toast({
            title: "Upgrade Required",
            description: `This feature requires ${requiredTier} tier. You are currently on ${currentTier} tier.`,
            variant: "destructive",
          });
        }
        return false;
      }
    }

    // Check usage limits
    const canPerform = await canUserPerformAction(featureName);
    
    if (!canPerform) {
      const limits = getTierLimits();
      const currentUsage = getCurrentUsage(featureName);
      const limit = limits[featureName as keyof typeof limits];
      
      if (onBlocked) {
        onBlocked(currentTier);
      } else {
        toast({
          title: "Usage Limit Reached",
          description: `You've used ${currentUsage}/${limit} ${featureName.replace('_', ' ')} for this month. Upgrade for higher limits.`,
          variant: "destructive",
        });
      }
      return false;
    }

    // Execute the feature
    if (onSuccess) {
      onSuccess();
    }

    // Increment usage after successful execution
    await incrementUsage(featureName);
    return true;
  }, [
    canUserPerformAction, 
    incrementUsage, 
    currentTier, 
    featureName, 
    requiredTier,
    onSuccess, 
    onBlocked, 
    showUpgradePrompt,
    getTierLimits,
    getCurrentUsage,
    toast
  ]);

  const getFeatureStatus = useCallback(() => {
    const limits = getTierLimits();
    const currentUsage = getCurrentUsage(featureName);
    const limit = limits[featureName as keyof typeof limits];
    
    // Ensure limit is a number or null
    const numericLimit = typeof limit === 'number' ? limit : null;
    
    return {
      currentUsage,
      limit: numericLimit,
      canUse: numericLimit === null || currentUsage < numericLimit,
      percentUsed: numericLimit ? Math.round((currentUsage / numericLimit) * 100) : 0
    };
  }, [featureName, getTierLimits, getCurrentUsage]);

  return { 
    executeFeature, 
    currentTier, 
    getFeatureStatus,
    limits: getTierLimits()
  };
};

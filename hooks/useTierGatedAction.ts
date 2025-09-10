
import { useCallback } from 'react';
import { useTierSystem } from './useTierSystem';
import { UserTier } from '@/types/tier';

interface TierGatedActionProps {
  featureName: string;
  onSuccess?: () => void;
  onBlocked?: (currentTier: UserTier) => void;
}

export const useTierGatedAction = ({ 
  featureName, 
  onSuccess, 
  onBlocked 
}: TierGatedActionProps) => {
  const { 
    canUserPerformAction, 
    incrementUsage, 
    currentTier, 
    showUpgradePrompt 
  } = useTierSystem();

  const executeAction = useCallback(async () => {
    const canPerform = await canUserPerformAction(featureName);
    
    if (!canPerform) {
      if (onBlocked) {
        onBlocked(currentTier);
      } else {
        showUpgradePrompt(featureName);
      }
      return false;
    }

    // Execute the action
    if (onSuccess) {
      onSuccess();
    }

    // Increment usage after successful action
    await incrementUsage(featureName);
    return true;
  }, [canUserPerformAction, incrementUsage, currentTier, featureName, onSuccess, onBlocked, showUpgradePrompt]);

  return { executeAction, currentTier };
};

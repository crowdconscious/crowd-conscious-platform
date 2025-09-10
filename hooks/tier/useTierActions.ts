
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useTierActions = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // Check if user can perform an action
  const canUserPerformAction = async (featureName: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc('can_user_perform_action', {
        p_user_id: user.id,
        p_feature_name: featureName
      });

      if (error) {
        console.error('Error checking user permission:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Error in canUserPerformAction:', error);
      return false;
    }
  };

  // Increment usage for a feature
  const incrementUsage = async (featureName: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.rpc('increment_usage', {
        p_user_id: user.id,
        p_feature_name: featureName
      });

      if (error) {
        console.error('Error incrementing usage:', error);
        return;
      }
    } catch (error) {
      console.error('Error in incrementUsage:', error);
    }
  };

  // Show upgrade prompt
  const showUpgradePrompt = (featureName: string, currentTier: string) => {
    toast({
      title: "Upgrade Required",
      description: `You've reached your ${currentTier} plan limit for ${featureName.replace('_', ' ')}. Upgrade to Pro or Premium for higher limits.`,
      variant: "destructive",
    });
  };

  return {
    canUserPerformAction,
    incrementUsage,
    showUpgradePrompt
  };
};


import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { UserTier } from '@/types/tier';
import { useToast } from '@/hooks/use-toast';

export const useTierManagement = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // Update user tier (admin function)
  const updateUserTier = async (userId: string, newTier: UserTier, expiresAt?: string) => {
    try {
      // Deactivate current tier
      await supabase
        .from('user_tiers')
        .update({ is_active: false })
        .eq('user_id', userId)
        .eq('is_active', true);

      // Create new tier record
      const { error } = await supabase
        .from('user_tiers')
        .insert({
          user_id: userId,
          tier: newTier,
          expires_at: expiresAt || null,
          is_active: true
        });

      if (error) {
        console.error('Error updating user tier:', error);
        throw error;
      }

      toast({
        title: "Tier Updated",
        description: `User tier has been updated to ${newTier}.`,
      });
    } catch (error) {
      console.error('Error in updateUserTier:', error);
      toast({
        title: "Error",
        description: "Failed to update user tier.",
        variant: "destructive",
      });
    }
  };

  return {
    updateUserTier
  };
};

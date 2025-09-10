
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { UserTier, TierFeature, UsageInfo } from '@/types/tier';

export const useTierData = () => {
  const { user } = useAuth();
  const [currentTier, setCurrentTier] = useState<UserTier>('free');
  const [tierFeatures, setTierFeatures] = useState<TierFeature[]>([]);
  const [usage, setUsage] = useState<UsageInfo[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's current tier
  const fetchUserTier = async () => {
    if (!user) return;
    
    try {
      console.log('Fetching tier for user:', user.id);
      
      // First check user_tiers table for explicit tier assignment
      const { data: tierData, error: tierError } = await supabase
        .from('user_tiers')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (tierError && tierError.code !== 'PGRST116') {
        console.error('Error fetching user tier:', tierError);
      }

      // If no explicit tier found, check profile user_type
      let detectedTier: UserTier = 'free';
      
      if (tierData?.tier) {
        detectedTier = tierData.tier;
        console.log('Found tier from user_tiers:', detectedTier);
      } else {
        // Fallback to profile user_type
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
        } else {
          detectedTier = (profileData?.user_type as UserTier) || 'free';
          console.log('Found tier from profile user_type:', detectedTier);
          
          // If profile shows pro but no user_tiers record, create one
          if (detectedTier === 'pro' || detectedTier === 'premium') {
            const { error: insertError } = await supabase
              .from('user_tiers')
              .insert({
                user_id: user.id,
                tier: detectedTier,
                is_active: true
              });
            
            if (insertError) {
              console.error('Error creating user_tiers record:', insertError);
            } else {
              console.log('Created user_tiers record for tier:', detectedTier);
            }
          }
        }
      }

      setCurrentTier(detectedTier);
      console.log('Final tier set to:', detectedTier);
    } catch (error) {
      console.error('Error in fetchUserTier:', error);
      setCurrentTier('free');
    }
  };

  // Fetch tier features
  const fetchTierFeatures = async () => {
    try {
      const { data, error } = await supabase
        .from('tier_features')
        .select('*')
        .order('tier', { ascending: true });

      if (error) {
        console.error('Error fetching tier features:', error);
        return;
      }

      setTierFeatures(data || []);
    } catch (error) {
      console.error('Error in fetchTierFeatures:', error);
    }
  };

  // Fetch user usage
  const fetchUsage = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('usage_tracking')
        .select('*')
        .eq('user_id', user.id)
        .gte('period_end', new Date().toISOString());

      if (error) {
        console.error('Error fetching usage:', error);
        return;
      }

      setUsage(data || []);
    } catch (error) {
      console.error('Error in fetchUsage:', error);
    }
  };

  const refreshData = async () => {
    await Promise.all([fetchUserTier(), fetchUsage()]);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        fetchUserTier(),
        fetchTierFeatures(),
        fetchUsage()
      ]);
      setLoading(false);
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  return {
    currentTier,
    tierFeatures,
    usage,
    loading,
    refreshData
  };
};

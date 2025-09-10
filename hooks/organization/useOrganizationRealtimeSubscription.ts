import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Global state to track organization-specific subscriptions
const organizationSubscriptions = new Map<string, any>();

export const useOrganizationRealtimeSubscription = (businessId: string, refetchStats: () => Promise<any>) => {
  const queryClient = useQueryClient();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!businessId) return;

    const subscriptionKey = `org-${businessId}`;
    
    // Only set up subscription once per business
    if (organizationSubscriptions.has(subscriptionKey) || hasInitialized.current) {
      console.log('Organization subscription already exists for business:', businessId);
      return;
    }

    hasInitialized.current = true;
    console.log('Setting up organization subscription for business:', businessId);

    const channel = supabase
      .channel(`business-member-changes-${businessId}-${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'business_members',
          filter: `business_id=eq.${businessId}`,
        },
        (payload) => {
          console.log('Business member change received:', payload);
          // Invalidate relevant queries
          queryClient.invalidateQueries({ queryKey: ['organization-stats', businessId] });
          queryClient.invalidateQueries({ queryKey: ['pending-requests', businessId] });
          queryClient.invalidateQueries({ queryKey: ['business-admin-data'] });
          
          // Force immediate refetch after a delay to ensure DB has been updated
          setTimeout(async () => {
            await refetchStats();
          }, 1000);
        }
      );

    // Store the channel
    organizationSubscriptions.set(subscriptionKey, channel);

    // Subscribe
    channel.subscribe((status) => {
      console.log('Organization subscription status:', status);
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('Organization channel subscription failed:', status);
        organizationSubscriptions.delete(subscriptionKey);
        hasInitialized.current = false;
      }
    });

    return () => {
      // Keep subscription active for other components
      console.log('Organization component unmounted, keeping subscription active');
      hasInitialized.current = false;
    };
  }, [businessId, queryClient, refetchStats]);
};

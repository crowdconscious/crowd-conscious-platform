
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef } from 'react';

// Global state to track user brand status subscriptions
const userBrandSubscriptions = new Map<string, any>();

export const useUserBrandStatus = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const hasInitialized = useRef(false);
    
    useEffect(() => {
        if (!user) {
            // Clean up if user logs out
            const subscription = userBrandSubscriptions.get(user?.id || 'current');
            if (subscription) {
                console.log('Cleaning up user brand status subscription');
                try {
                    supabase.removeChannel(subscription);
                } catch (error) {
                    console.log('Error removing user brand channel:', error);
                }
                userBrandSubscriptions.delete(user?.id || 'current');
            }
            hasInitialized.current = false;
            return;
        }

        const subscriptionKey = user.id;
        
        // Only set up subscription once per user
        if (userBrandSubscriptions.has(subscriptionKey) || hasInitialized.current) {
            console.log('User brand subscription already exists');
            return;
        }

        hasInitialized.current = true;
        console.log('Setting up user brand status subscription for:', user.id);

        const channel = supabase
            .channel(`brand-member-status-changes-${user.id}-${Date.now()}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'brand_members',
                    filter: `user_id=eq.${user.id}`,
                },
                (payload) => {
                    console.log('Received brand member update:', payload);
                    queryClient.invalidateQueries({ queryKey: ['user-brand-status', user.id] });
                    queryClient.invalidateQueries({ queryKey: ['user-brand-role-check', user.id] });
                }
            );

        // Store the channel
        userBrandSubscriptions.set(subscriptionKey, channel);

        // Subscribe
        channel.subscribe((status) => {
            console.log('User brand subscription status:', status);
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                console.error('User brand channel subscription failed:', status);
                userBrandSubscriptions.delete(subscriptionKey);
                hasInitialized.current = false;
            }
        });

        return () => {
            console.log('User brand component unmounted, keeping subscription active');
            hasInitialized.current = false;
        };
    }, [user?.id, queryClient]);
    
    return useQuery({
        queryKey: ['user-brand-status', user?.id],
        queryFn: async () => {
            if (!user) return false;
            
            const { data, error } = await supabase.rpc('is_brand_associated', {
                p_user_id: user.id
            });

            if (error) {
                console.error('Error checking user brand status via RPC:', error);
                return false;
            }
            
            return data;
        },
        enabled: !!user,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

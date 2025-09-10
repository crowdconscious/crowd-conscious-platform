
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef } from 'react';

// Global state to track user business status subscriptions
const userBusinessSubscriptions = new Map<string, any>();

export const useUserBusinessStatus = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const hasInitialized = useRef(false);
    
    useEffect(() => {
        if (!user) {
            // Clean up if user logs out
            const subscription = userBusinessSubscriptions.get(user?.id || 'current');
            if (subscription) {
                console.log('Cleaning up user business status subscription');
                try {
                    supabase.removeChannel(subscription);
                } catch (error) {
                    console.log('Error removing user business channel:', error);
                }
                userBusinessSubscriptions.delete(user?.id || 'current');
            }
            hasInitialized.current = false;
            return;
        }

        const subscriptionKey = user.id;
        
        // Only set up subscription once per user
        if (userBusinessSubscriptions.has(subscriptionKey) || hasInitialized.current) {
            console.log('User business subscription already exists');
            return;
        }

        hasInitialized.current = true;
        console.log('Setting up user business status subscription for:', user.id);

        const channel = supabase
            .channel(`business-member-status-changes-${user.id}-${Date.now()}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'business_members',
                    filter: `user_id=eq.${user.id}`,
                },
                (payload) => {
                    console.log('Received business member update:', payload);
                    queryClient.invalidateQueries({ queryKey: ['user-business-status', user.id] });
                    queryClient.invalidateQueries({ queryKey: ['user-business-role-check', user.id] });
                }
            );

        // Store the channel
        userBusinessSubscriptions.set(subscriptionKey, channel);

        // Subscribe
        channel.subscribe((status) => {
            console.log('User business subscription status:', status);
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                console.error('User business channel subscription failed:', status);
                userBusinessSubscriptions.delete(subscriptionKey);
                hasInitialized.current = false;
            }
        });

        return () => {
            console.log('User business component unmounted, keeping subscription active');
            hasInitialized.current = false;
        };
    }, [user?.id, queryClient]);
    
    return useQuery({
        queryKey: ['user-business-status', user?.id],
        queryFn: async () => {
            if (!user) return false;
            
            const { data, error } = await supabase.rpc('is_business_associated', {
                p_user_id: user.id
            });

            if (error) {
                console.error('Error checking user business status via RPC:', error);
                return false;
            }
            
            return data;
        },
        enabled: !!user,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

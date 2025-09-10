
import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Global state to track active subscriptions per user
const activePollSubscriptions = new Map<string, any>();

export const usePollSubscriptions = (user: any) => {
  const queryClient = useQueryClient();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!user) {
      // Clean up if user logs out
      const subscription = activePollSubscriptions.get('current');
      if (subscription) {
        console.log('User logged out, cleaning up poll channel');
        try {
          supabase.removeChannel(subscription);
        } catch (error) {
          console.log('Error removing poll channel:', error);
        }
        activePollSubscriptions.delete('current');
      }
      hasInitialized.current = false;
      return;
    }

    // Only set up the subscription once per session
    if (activePollSubscriptions.has('current') || hasInitialized.current) {
      console.log('Poll subscription already exists, skipping');
      return;
    }

    hasInitialized.current = true;
    console.log('Creating new polls subscription for user:', user.id);
    
    // Create a channel with a unique name
    const channelName = `polls-${user.id}-${Date.now()}`;
    
    // Configure the channel and listeners BEFORE subscribing
    const channel = supabase.channel(channelName);
    
    // Add all listeners
    channel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_polls'
        },
        () => {
          console.log('Polls table changed, invalidating queries');
          queryClient.invalidateQueries({ queryKey: ['polls'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_options'
        },
        () => {
          console.log('Poll options table changed, invalidating queries');
          queryClient.invalidateQueries({ queryKey: ['polls'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_votes'
        },
        () => {
          console.log('Poll votes table changed, invalidating queries');
          queryClient.invalidateQueries({ queryKey: ['polls'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_text_responses'
        },
        () => {
          console.log('Poll text responses table changed, invalidating queries');
          queryClient.invalidateQueries({ queryKey: ['polls'] });
        }
      );

    // Store channel in the Map BEFORE subscribing
    activePollSubscriptions.set('current', channel);

    // Now that everything is set up, subscribe to the channel
    channel.subscribe((status) => {
      console.log('Poll subscription status:', status);
      
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.error('Poll channel subscription failed:', status);
        activePollSubscriptions.delete('current');
        hasInitialized.current = false;
      }
    });

    return () => {
      console.log('Poll component unmounted, but keeping subscription active');
      hasInitialized.current = false;
    };
  }, [user?.id, queryClient]);
};

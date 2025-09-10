
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { CreateEventParams, UpdateEventParams } from '@/types/event';

export const useEventMutations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const createEventMutation = useMutation({
    mutationFn: async (eventData: CreateEventParams) => {
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('community_events')
        .insert({
          title: eventData.title,
          description: eventData.description,
          event_date: eventData.eventDate.toISOString(),
          end_date: eventData.endDate?.toISOString(),
          location: eventData.location,
          max_attendees: eventData.maxAttendees,
          organizer_id: user.id,
          current_attendees: 0,
          status: 'upcoming',
          flyer_image_url: eventData.flyerImageUrl,
          external_link: eventData.externalLink,
          business_id: eventData.businessId
        });

      if (error) throw error;
    },
    onMutate: () => setIsCreating(true),
    onSettled: () => setIsCreating(false),
    onSuccess: () => {
      toast({
        title: 'Event Created',
        description: 'Your event has been created successfully!'
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create event. Please try again.',
        variant: 'destructive'
      });
      console.error('Create event error:', error);
    }
  });

  const updateEventMutation = useMutation({
    mutationFn: async (eventData: UpdateEventParams) => {
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('community_events')
        .update({
          title: eventData.title,
          description: eventData.description,
          event_date: eventData.eventDate.toISOString(),
          end_date: eventData.endDate?.toISOString(),
          location: eventData.location,
          max_attendees: eventData.maxAttendees,
          flyer_image_url: eventData.flyerImageUrl,
          external_link: eventData.externalLink
        })
        .eq('id', eventData.id)
        .eq('organizer_id', user.id);

      if (error) throw error;
    },
    onMutate: () => setIsUpdating(true),
    onSettled: () => setIsUpdating(false),
    onSuccess: () => {
      toast({
        title: 'Event Updated',
        description: 'Your event has been updated successfully!'
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['user-events'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update event. Please try again.',
        variant: 'destructive'
      });
      console.error('Update event error:', error);
    }
  });

  const joinEventMutation = useMutation({
    mutationFn: async ({ eventId, isJoining: joining }: { eventId: string; isJoining: boolean }) => {
      if (!user) throw new Error('User not authenticated');

      if (joining) {
        const { error } = await supabase
          .from('event_attendees')
          .insert({
            event_id: eventId,
            user_id: user.id
          });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('event_attendees')
          .delete()
          .eq('event_id', eventId)
          .eq('user_id', user.id);
        if (error) throw error;
      }
    },
    onMutate: () => setIsJoining(true),
    onSettled: () => setIsJoining(false),
    onSuccess: (_, variables) => {
      toast({
        title: variables.isJoining ? 'Joined Event' : 'Left Event',
        description: variables.isJoining ? 'You have joined the event!' : 'You have left the event.'
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update event attendance. Please try again.',
        variant: 'destructive'
      });
      console.error('Join event error:', error);
    }
  });

  const createEvent = (eventData: CreateEventParams) => {
    createEventMutation.mutate(eventData);
  };

  const updateEvent = (eventData: UpdateEventParams) => {
    updateEventMutation.mutate(eventData);
  };

  const joinEvent = (eventId: string, isCurrentlyJoined: boolean) => {
    joinEventMutation.mutate({ eventId, isJoining: !isCurrentlyJoined });
  };

  return {
    createEvent,
    isCreating,
    updateEvent,
    isUpdating,
    joinEvent,
    isJoining
  };
};

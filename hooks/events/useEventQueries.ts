import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Event } from '@/types/event';

export const useEventQueries = () => {
  const { user } = useAuth();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data: eventsData, error } = await supabase
        .from('community_events')
        .select(`
          *,
          profiles!community_events_organizer_id_fkey(full_name),
          event_attendees!event_attendees_event_id_fkey(user_id)
        `)
        .eq('status', 'upcoming')
        .order('event_date', { ascending: true });

      if (error) throw error;

      // Compute attendee counts including anonymous registrations
      const eventIds = (eventsData || []).map((e: any) => e.id);
      let anonCounts: Record<string, number> = {};

      if (eventIds.length > 0) {
        const { data: anonRegs = [], error: anonErr } = await supabase
          .from('anonymous_event_registrations')
          .select('event_id')
          .in('event_id', eventIds);
        if (anonErr) {
          console.error('❌ Error fetching anonymous event registrations:', anonErr);
        } else {
          for (const r of anonRegs) {
            const id = r.event_id as string;
            anonCounts[id] = (anonCounts[id] || 0) + 1;
          }
        }
      }

      const transformedEvents: Event[] = eventsData.map((event: any) => ({
        id: event.id,
        title: event.title,
        description: event.description,
        event_date: event.event_date,
        end_date: event.end_date,
        location: event.location,
        max_attendees: event.max_attendees,
        current_attendees: (event.event_attendees?.length || 0) + (anonCounts[event.id] || 0),
        organizer_id: event.organizer_id,
        organizer_name: event.profiles?.full_name,
        status: event.status,
        user_attending: user ? event.event_attendees?.some((attendee: any) => attendee.user_id === user.id) : false,
        flyer_image_url: event.flyer_image_url,
        external_link: event.external_link
      }));

      return transformedEvents;
    },
    enabled: !!user,
  });

  const { data: userEvents = [], isLoading: isLoadingUserEvents } = useQuery({
    queryKey: ['user-events', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: eventsData, error } = await supabase
        .from('community_events')
        .select(`
          *,
          profiles!community_events_organizer_id_fkey(full_name),
          event_attendees!event_attendees_event_id_fkey(user_id)
        `)
        .eq('organizer_id', user.id)
        .order('event_date', { ascending: true });

      if (error) throw error;

      // Include anonymous registrations in counts for organizer's events
      const eventIds = (eventsData || []).map((e: any) => e.id);
      let anonCounts: Record<string, number> = {};
      if (eventIds.length > 0) {
        const { data: anonRegs = [], error: anonErr } = await supabase
          .from('anonymous_event_registrations')
          .select('event_id')
          .in('event_id', eventIds);
        if (!anonErr) {
          for (const r of anonRegs) {
            const id = r.event_id as string;
            anonCounts[id] = (anonCounts[id] || 0) + 1;
          }
        } else {
          console.error('❌ Error fetching anonymous registrations for organizer view:', anonErr);
        }
      }

      const transformedEvents: Event[] = eventsData.map(event => ({
        id: event.id,
        title: event.title,
        description: event.description,
        event_date: event.event_date,
        end_date: event.end_date,
        location: event.location,
        max_attendees: event.max_attendees,
        current_attendees: (event.event_attendees?.length || 0) + (anonCounts[event.id] || 0),
        organizer_id: event.organizer_id,
        organizer_name: event.profiles?.full_name,
        status: event.status,
        user_attending: event.event_attendees?.some((attendee: any) => attendee.user_id === user.id),
        flyer_image_url: event.flyer_image_url,
        external_link: event.external_link
      }));

      return transformedEvents;
    },
    enabled: !!user,
  });

  return {
    events,
    isLoading,
    userEvents,
    isLoadingUserEvents
  };
};

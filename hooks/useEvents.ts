
import { useEventQueries } from './events/useEventQueries';
import { useEventMutations } from './events/useEventMutations';

export const useEvents = () => {
  const { events, isLoading, userEvents, isLoadingUserEvents } = useEventQueries();
  const { createEvent, isCreating, updateEvent, isUpdating, joinEvent, isJoining } = useEventMutations();

  return {
    events,
    isLoading,
    userEvents,
    isLoadingUserEvents,
    createEvent,
    isCreating,
    updateEvent,
    isUpdating,
    joinEvent,
    isJoining
  };
};

// Re-export types for backward compatibility
export type { Event, CreateEventParams, UpdateEventParams } from '@/types/event';

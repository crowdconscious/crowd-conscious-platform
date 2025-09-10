
import React, { useState } from 'react';
import { Calendar, Users, Plus, MapPin, Clock, MessageCircle, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/contexts/AuthContext';
import CreateEvent from '../CreateEvent';
import Comments from '../Comments';

interface EventsSidebarProps {
  isPremiumUser: boolean;
}

const EventsSidebar: React.FC<EventsSidebarProps> = ({ isPremiumUser }) => {
  const { user } = useAuth();
  const { events, isLoading, joinEvent, isJoining } = useEvents();
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [openComments, setOpenComments] = useState<string | null>(null);

  // Filter out expired events
  const upcomingEvents = events.filter(event => 
    new Date(event.event_date) > new Date()
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const toggleComments = (eventId: string) => {
    setOpenComments(openComments === eventId ? null : eventId);
  };

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-600 rounded w-3/4"></div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-600 rounded"></div>
            <div className="h-20 bg-gray-600 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center">
          <Calendar className="w-5 h-5 text-green-400 mr-2" />
          Upcoming Events
        </h3>
        {isPremiumUser && !showCreateEvent && (
          <Button 
            onClick={() => setShowCreateEvent(true)}
            className="bg-green-500 hover:bg-green-600 text-white"
            size="sm"
          >
            <Plus size={16} className="mr-1" />
            Create
          </Button>
        )}
      </div>

      {showCreateEvent && (
        <div className="mb-6">
          <CreateEvent onClose={() => setShowCreateEvent(false)} />
        </div>
      )}
      
      <div className="space-y-4">
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-300">
              No upcoming events. {isPremiumUser ? 'Create the first one!' : ''}
            </p>
          </div>
        ) : (
          upcomingEvents.map(event => (
            <div key={event.id} className="border border-gray-600 rounded-lg p-4 bg-gray-700 hover:bg-gray-600 transition-colors">
              {event.flyer_image_url && (
                <div className="mb-3">
                  <img 
                    src={event.flyer_image_url} 
                    alt={`${event.title} flyer`}
                    className="w-full h-48 object-cover rounded-lg border border-gray-500"
                  />
                </div>
              )}
              
              <h4 className="font-semibold text-white mb-2">{event.title}</h4>
              
              <div className="space-y-1 text-sm text-gray-300 mb-3">
                <div className="flex items-center">
                  <Calendar size={12} className="mr-2 text-green-400" />
                  {formatDate(event.event_date)}
                </div>
                <div className="flex items-center ml-4">
                  <Clock size={12} className="mr-2 text-blue-400" />
                  {formatTime(event.event_date)}
                </div>
                {event.location && (
                  <div className="flex items-center ml-4">
                    <MapPin size={12} className="mr-2 text-purple-400" />
                    {event.location}
                  </div>
                )}
              </div>
              
              {event.description && (
                <p className="text-sm text-gray-200 mb-3">{event.description}</p>
              )}
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-600">
                <div className="flex items-center text-sm text-gray-300">
                  <Users size={12} className="mr-1 text-orange-400" />
                  <span>
                    {event.current_attendees}
                    {event.max_attendees && `/${event.max_attendees}`}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => toggleComments(event.id)}
                    variant="ghost"
                    size="sm"
                    className="text-gray-300 hover:text-green-400 hover:bg-gray-600"
                  >
                    <MessageCircle size={14} />
                  </Button>
                  
                  {user && (
                    <Button
                      onClick={() => joinEvent(event.id, event.user_attending || false)}
                      disabled={
                        isJoining || 
                        (!event.user_attending && event.max_attendees && event.current_attendees >= event.max_attendees)
                      }
                      size="sm"
                      variant={event.user_attending ? "outline" : "default"}
                      className={event.user_attending ? 
                        "border-green-500 text-green-400 hover:bg-green-500 hover:text-white" : 
                        "bg-green-500 text-white hover:bg-green-600"
                      }
                    >
                      {event.user_attending ? 'Leave' : 'Join'}
                    </Button>
                  )}
                </div>
              </div>

              <Comments
                contentType="event"
                contentId={event.id}
                isOpen={openComments === event.id}
                onClose={() => setOpenComments(null)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EventsSidebar;

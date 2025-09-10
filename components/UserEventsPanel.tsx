
import React, { useState } from 'react';
import { Calendar, Users, MapPin, Clock, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEvents } from '@/hooks/useEvents';
import EditEvent from './EditEvent';

const UserEventsPanel: React.FC = () => {
  const { userEvents, isLoadingUserEvents } = useEvents();
  const [editingEvent, setEditingEvent] = useState<string | null>(null);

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

  const eventToEdit = userEvents.find(event => event.id === editingEvent);

  if (isLoadingUserEvents) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
      <h3 className="text-xl font-bold text-gray-800 flex items-center mb-4">
        <Calendar className="w-5 h-5 text-green-600 mr-2" />
        My Events
      </h3>

      {editingEvent && eventToEdit && (
        <div className="mb-6">
          <EditEvent 
            event={eventToEdit} 
            onClose={() => setEditingEvent(null)} 
          />
        </div>
      )}
      
      <div className="space-y-4">
        {userEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
              You haven't created any events yet.
            </p>
          </div>
        ) : (
          userEvents.map(event => (
            <div key={event.id} className="border border-gray-100 rounded-lg p-4">
              {event.flyer_image_url && (
                <div className="mb-3">
                  <img 
                    src={event.flyer_image_url} 
                    alt={`${event.title} flyer`}
                    className="w-full h-48 object-cover rounded-lg border border-gray-200"
                  />
                </div>
              )}
              
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-gray-800">{event.title}</h4>
                <Button
                  onClick={() => setEditingEvent(event.id)}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-green-600"
                >
                  <Edit size={16} />
                </Button>
              </div>
              
              <div className="space-y-1 text-sm text-gray-600 mb-3">
                <div className="flex items-center">
                  <Calendar size={12} className="mr-2" />
                  {formatDate(event.event_date)}
                </div>
                <div className="flex items-center ml-4">
                  <Clock size={12} className="mr-2" />
                  {formatTime(event.event_date)}
                </div>
                {event.location && (
                  <div className="flex items-center ml-4">
                    <MapPin size={12} className="mr-2" />
                    {event.location}
                  </div>
                )}
              </div>
              
              {event.description && (
                <p className="text-sm text-gray-700 mb-3">{event.description}</p>
              )}
              
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center text-sm text-gray-600">
                  <Users size={12} className="mr-1" />
                  <span>
                    {event.current_attendees}
                    {event.max_attendees && `/${event.max_attendees}`} attendees
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    {event.status}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UserEventsPanel;

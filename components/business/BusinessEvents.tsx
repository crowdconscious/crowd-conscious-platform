
import React from 'react';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';

interface BusinessEvent {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  organizer_name?: string;
  organizer_avatar?: string;
}

interface BusinessEventsProps {
  events: BusinessEvent[];
  isLoading: boolean;
}

const BusinessEvents: React.FC<BusinessEventsProps> = ({ events, isLoading }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Calendar className="w-4 h-4 text-green-400" />
        <h4 className="font-semibold text-white">Upcoming Events</h4>
      </div>
      
      {isLoading ? (
        <div className="text-sm text-gray-300 italic">Loading events...</div>
      ) : events.length > 0 ? (
        <div className="space-y-2">
          {events.map((event) => (
            <div key={event.id} className="bg-gray-700 p-3 rounded-lg border border-gray-600">
              <div className="flex items-start space-x-2 mb-2">
                <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-600 flex items-center justify-center flex-shrink-0">
                  {event.organizer_avatar ? (
                    <img 
                      src={event.organizer_avatar} 
                      alt={event.organizer_name || 'Organizer'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={12} className="text-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-white text-sm">{event.title}</div>
                  <div className="text-xs text-gray-300 mt-1">
                    {format(new Date(event.event_date), 'MMM dd, yyyy • h:mm a')}
                  </div>
                  {event.description && (
                    <div className="text-xs text-gray-200 mt-1">{event.description}</div>
                  )}
                  {event.location && (
                    <div className="text-xs text-gray-300 mt-1">📍 {event.location}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-gray-300 italic">No upcoming events</div>
      )}
    </div>
  );
};

export default BusinessEvents;

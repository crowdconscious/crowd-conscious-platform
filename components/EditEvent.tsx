
import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useEvents, Event, UpdateEventParams } from '@/hooks/useEvents';
import FlyerUpload from './FlyerUpload';

interface EditEventProps {
  event: Event;
  onClose: () => void;
}

const EditEvent: React.FC<EditEventProps> = ({ event, onClose }) => {
  const { updateEvent, isUpdating } = useEvents();
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description || '');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState(event.location || '');
  const [maxAttendees, setMaxAttendees] = useState(event.max_attendees?.toString() || '');
  const [flyerImageUrl, setFlyerImageUrl] = useState<string | null>(event.flyer_image_url || null);

  useEffect(() => {
    // Parse the event date and time
    const eventDateTime = new Date(event.event_date);
    setEventDate(eventDateTime.toISOString().split('T')[0]);
    setEventTime(eventDateTime.toTimeString().slice(0, 5));

    // Parse end date and time if available
    if (event.end_date) {
      const endDateTime = new Date(event.end_date);
      setEndDate(endDateTime.toISOString().split('T')[0]);
      setEndTime(endDateTime.toTimeString().slice(0, 5));
    }
  }, [event]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !eventDate || !eventTime) return;

    const eventDateTime = new Date(`${eventDate}T${eventTime}`);
    const endDateTime = endDate && endTime ? new Date(`${endDate}T${endTime}`) : undefined;

    const eventData: UpdateEventParams = {
      id: event.id,
      title: title.trim(),
      description: description.trim() || undefined,
      eventDate: eventDateTime,
      endDate: endDateTime,
      location: location.trim() || undefined,
      maxAttendees: maxAttendees ? parseInt(maxAttendees) : undefined,
      flyerImageUrl
    };

    updateEvent(eventData);
    onClose();
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Edit Event</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X size={20} />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            Event Title *
          </Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Zero Waste Workshop"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            Description
          </Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what the event is about..."
            rows={3}
          />
        </div>

        <FlyerUpload 
          onImageUpload={setFlyerImageUrl}
          currentImageUrl={flyerImageUrl}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              <Calendar className="w-4 h-4 inline mr-1" />
              Event Date *
            </Label>
            <Input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              min={today}
              required
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              Start Time *
            </Label>
            <Input
              type="time"
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              End Date
            </Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={eventDate || today}
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              End Time
            </Label>
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            <MapPin className="w-4 h-4 inline mr-1" />
            Location
          </Label>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Green Earth Cafe"
          />
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            <Users className="w-4 h-4 inline mr-1" />
            Max Attendees
          </Label>
          <Input
            type="number"
            value={maxAttendees}
            onChange={(e) => setMaxAttendees(e.target.value)}
            placeholder="30"
            min="1"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isUpdating || !title.trim() || !eventDate || !eventTime}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            {isUpdating ? 'Updating Event...' : 'Update Event'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;

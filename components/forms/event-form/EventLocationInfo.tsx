
import React from 'react';
import { MapPin, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface EventLocationInfoProps {
  location: string;
  setLocation: (value: string) => void;
  maxAttendees: string;
  setMaxAttendees: (value: string) => void;
}

const EventLocationInfo: React.FC<EventLocationInfoProps> = ({
  location,
  setLocation,
  maxAttendees,
  setMaxAttendees
}) => {
  return (
    <>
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
    </>
  );
};

export default EventLocationInfo;

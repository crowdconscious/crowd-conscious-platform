
import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAvailableCertifications } from '@/hooks/certification/useAvailableCertifications';
import { useEventForm } from '@/hooks/useEventForm';
import FlyerUpload from './FlyerUpload';
import ExternalLinkInput from './ExternalLinkInput';
import EventBasicInfo from './event-form/EventBasicInfo';
import EventDateTime from './event-form/EventDateTime';
import EventLocationInfo from './event-form/EventLocationInfo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AddBusinessModal from './AddBusinessModal';

interface CreateEventProps {
  onClose?: () => void;
}

const CreateEvent: React.FC<CreateEventProps> = ({ onClose }) => {
  const { data: certifications = [] } = useAvailableCertifications();
  const {
    title, setTitle,
    description, setDescription,
    eventDate, setEventDate,
    eventTime, setEventTime,
    endDate, setEndDate,
    endTime, setEndTime,
    location, setLocation,
    maxAttendees, setMaxAttendees,
    certificationId, setCertificationId,
    flyerImageUrl, setFlyerImageUrl,
    externalLink, setExternalLink,
    businessId, setBusinessId,
    handleSubmit,
    isCreating,
    isFormValid
  } = useEventForm(onClose);

  const { user } = useAuth();
  const [businessLocations, setBusinessLocations] = useState<{ id: string; name: string }[]>([]);
  const [showAddBusiness, setShowAddBusiness] = useState(false);

  const refreshBusinessLocations = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('business_members')
      .select('business_id, business_locations(id, name)')
      .eq('user_id', user.id)
      .eq('status', 'accepted')
      .not('business_locations', 'is', null);
    if (!error && data) {
      const locations = data.map((item: any) => ({
        id: item.business_id,
        name: item.business_locations?.name || 'Unknown Location',
      }));
      setBusinessLocations(locations);
    } else {
      console.error('Error fetching business locations:', error);
    }
  };

  useEffect(() => {
    refreshBusinessLocations();
  }, [user]);

  // Since only pro/premium users can create events, we can assume they have pro access
  const isPremiumUser = true;
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Create Community Event</h3>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={20} />
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <EventBasicInfo
          title={title}
          setTitle={setTitle}
          description={description}
          setDescription={setDescription}
          certificationId={certificationId}
          setCertificationId={setCertificationId}
          certifications={certifications}
        />

        {/* Business selection (required) */}
        {businessLocations.length > 0 ? (
          <div>
            <label className="text-sm font-medium text-gray-700">Select Organization (Required)</label>
            <Select value={businessId} onValueChange={setBusinessId}>
              <SelectTrigger>
                <SelectValue placeholder="Select organization" />
              </SelectTrigger>
              <SelectContent>
                {businessLocations.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <div className="text-sm text-gray-500 flex items-center justify-between p-3 border border-gray-200 rounded-md">
            <span>You need an approved business to create events.</span>
            <Button type="button" variant="outline" onClick={() => setShowAddBusiness(true)}>
              Add Business
            </Button>
          </div>
        )}

        <ExternalLinkInput
          value={externalLink}
          onChange={setExternalLink}
          label="External Registration Link"
          placeholder="https://eventbrite.com/your-event"
          isPremiumUser={isPremiumUser}
        />

        <FlyerUpload 
          onImageUpload={setFlyerImageUrl}
          currentImageUrl={flyerImageUrl}
        />

        <EventDateTime
          eventDate={eventDate}
          setEventDate={setEventDate}
          eventTime={eventTime}
          setEventTime={setEventTime}
          endDate={endDate}
          setEndDate={setEndDate}
          endTime={endTime}
          setEndTime={setEndTime}
          today={today}
        />

        <EventLocationInfo
          location={location}
          setLocation={setLocation}
          maxAttendees={maxAttendees}
          setMaxAttendees={setMaxAttendees}
        />

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button 
            type="submit" 
            disabled={isCreating || !isFormValid}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            {isCreating ? 'Creating Event...' : 'Create Event'}
          </Button>
        </div>

        {/* Add Business Modal */}
        {showAddBusiness && (
          <AddBusinessModal
            open={showAddBusiness}
            onOpenChange={(open) => {
              setShowAddBusiness(open);
              if (!open) {
                refreshBusinessLocations();
              }
            }}
          />
        )}
      </form>
    </div>
  );
};

export default CreateEvent;

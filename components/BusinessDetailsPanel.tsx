
import React, { useEffect, useState } from 'react';
import { BusinessLocation } from '@/types/business';
import { supabase } from '@/integrations/supabase/client';
import BusinessHeader from './business/BusinessHeader';
import BusinessOwnerInfo from './business/BusinessOwnerInfo';
import BusinessCertifications from './business/BusinessCertifications';
import BusinessOffers from './business/BusinessOffers';
import BusinessEvents from './business/BusinessEvents';
import BusinessContact from './business/BusinessContact';
import EmptyBusinessState from './business/EmptyBusinessState';

interface BusinessDetailsPanelProps {
  selectedLocation: BusinessLocation | null;
}

interface BusinessEvent {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  organizer_name?: string;
  organizer_avatar?: string;
}

const BusinessDetailsPanel: React.FC<BusinessDetailsPanelProps> = ({
  selectedLocation
}) => {
  const [businessEvents, setBusinessEvents] = useState<BusinessEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [ownerProfile, setOwnerProfile] = useState<{name: string, avatar_url?: string} | null>(null);

  useEffect(() => {
    if (selectedLocation) {
      fetchBusinessEvents();
      fetchOwnerProfile();
    } else {
      setBusinessEvents([]);
      setOwnerProfile(null);
    }
  }, [selectedLocation]);

  const fetchOwnerProfile = async () => {
    if (!selectedLocation?.owner_id) return;

    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('full_name, avatar_url')
        .eq('id', selectedLocation.owner_id)
        .single();

      if (error) {
        console.error('Error fetching owner profile:', error);
        return;
      }

      if (profile) {
        setOwnerProfile({
          name: profile.full_name || 'Business Owner',
          avatar_url: profile.avatar_url
        });
      }
    } catch (error) {
      console.error('Error fetching owner profile:', error);
    }
  };

  const fetchBusinessEvents = async () => {
    if (!selectedLocation?.owner_id) return;

    setIsLoadingEvents(true);
    try {
      const { data: events, error } = await supabase
        .from('community_events')
        .select(`
          id,
          title,
          description,
          event_date,
          location,
          profiles!community_events_organizer_id_fkey(full_name, avatar_url)
        `)
        .eq('organizer_id', selectedLocation.owner_id)
        .eq('status', 'upcoming')
        .gte('event_date', new Date().toISOString())
        .order('event_date', { ascending: true });

      if (error) {
        console.error('Error fetching business events:', error);
        return;
      }

      if (events) {
        const transformedEvents: BusinessEvent[] = events.map(event => ({
          id: event.id,
          title: event.title,
          description: event.description,
          event_date: event.event_date,
          location: event.location,
          organizer_name: event.profiles?.full_name,
          organizer_avatar: event.profiles?.avatar_url
        }));
        setBusinessEvents(transformedEvents);
      }
    } catch (error) {
      console.error('Error fetching business events:', error);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  if (!selectedLocation) {
    return <EmptyBusinessState />;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 animate-fade-in">
      <div className="space-y-4">
        <BusinessHeader business={selectedLocation} />
        
        <BusinessOwnerInfo ownerProfile={ownerProfile} />
        
        <BusinessCertifications certifications={selectedLocation.business_certifications} />

        <BusinessOffers offers={selectedLocation.business_offers} />

        <BusinessEvents events={businessEvents} isLoading={isLoadingEvents} />

        <BusinessContact business={selectedLocation} />
      </div>
    </div>
  );
};

export default BusinessDetailsPanel;


import React, { useEffect, useState } from 'react';
import { BrandLocation } from '@/types/brand';
import { supabase } from '@/integrations/supabase/client';
import BrandHeader from './BrandHeader';
import BrandOwnerInfo from './BrandOwnerInfo';
import BrandCertifications from './BrandCertifications';
import BrandOffers from './BrandOffers';
import BrandEvents from './BrandEvents';
import BrandContact from './BrandContact';
import EmptyBrandState from './EmptyBrandState';

interface BrandDetailsPanelProps {
  selectedLocation: BrandLocation | null;
}

interface BrandEvent {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  organizer_name?: string;
  organizer_avatar?: string;
}

const BrandDetailsPanel: React.FC<BrandDetailsPanelProps> = ({
  selectedLocation
}) => {
  const [brandEvents, setBrandEvents] = useState<BrandEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [ownerProfile, setOwnerProfile] = useState<{name: string, avatar_url?: string} | null>(null);

  useEffect(() => {
    if (selectedLocation) {
      fetchBrandEvents();
      fetchOwnerProfile();
    } else {
      setBrandEvents([]);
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
          name: profile.full_name || 'Brand Owner',
          avatar_url: profile.avatar_url || undefined
        });
      }
    } catch (error) {
      console.error('Error fetching owner profile:', error);
    }
  };

  const fetchBrandEvents = async () => {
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
        console.error('Error fetching brand events:', error);
        return;
      }

      if (events) {
        const transformedEvents: BrandEvent[] = events.map(event => ({
          id: event.id,
          title: event.title,
          description: event.description || undefined,
          event_date: event.event_date,
          location: event.location || undefined,
          organizer_name: event.profiles?.full_name || undefined,
          organizer_avatar: event.profiles?.avatar_url || undefined
        }));
        setBrandEvents(transformedEvents);
      }
    } catch (error) {
      console.error('Error fetching brand events:', error);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  if (!selectedLocation) {
    return <EmptyBrandState />;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 animate-fade-in">
      <div className="space-y-4">
        <BrandHeader brand={selectedLocation} />
        
        <BrandOwnerInfo ownerProfile={ownerProfile} />
        
        <BrandCertifications certifications={selectedLocation.brand_certifications} />

        <BrandOffers offers={selectedLocation.brand_offers} />

        <BrandEvents events={brandEvents} isLoading={isLoadingEvents} />

        <BrandContact brand={selectedLocation} />
      </div>
    </div>
  );
};

export default BrandDetailsPanel;

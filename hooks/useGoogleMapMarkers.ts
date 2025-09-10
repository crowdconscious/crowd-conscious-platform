
import { useEffect, useRef } from 'react';
import { BusinessLocation } from '@/types/business';
import { createBusinessMarker, fitMapToBounds } from '@/utils/googleMapMarkers';
import { useValidBusinesses } from './useValidBusinesses';

export const useGoogleMapMarkers = (
  map: google.maps.Map | null,
  businesses: BusinessLocation[],
  onMarkerClick: (business: BusinessLocation) => void
) => {
  const markersRef = useRef<google.maps.Marker[]>([]);
  const validBusinesses = useValidBusinesses(businesses);

  useEffect(() => {
    console.log('🗺️ useGoogleMapMarkers effect triggered', {
      mapExists: !!map,
      totalBusinesses: businesses.length,
      validBusinessesCount: validBusinesses.length,
      validBusinesses: validBusinesses.map(b => ({ 
        name: b.name, 
        lat: b.latitude, 
        lng: b.longitude 
      }))
    });

    if (!map) {
      console.log('❌ Map is null, cannot add markers');
      return;
    }

    if (!validBusinesses.length) {
      console.log('❌ No valid businesses to show markers for');
      return;
    }

    // Clear existing markers first
    console.log('🗑️ Clearing', markersRef.current.length, 'existing markers');
    markersRef.current.forEach(marker => {
      try {
        marker.setMap(null);
      } catch (error) {
        console.warn('Error removing marker:', error);
      }
    });
    markersRef.current = [];

    const addMarkersToMap = async () => {
      console.log('🎯 Starting to add markers for', validBusinesses.length, 'businesses');
      
      // Add markers for each business
      for (const business of validBusinesses) {
        try {
          console.log(`🎯 Creating marker for: ${business.name} at [${business.longitude}, ${business.latitude}]`);
          
          const marker = await createBusinessMarker(business, map, onMarkerClick);
          
          if (marker) {
            markersRef.current.push(marker);
            console.log(`✅ Successfully added marker for: ${business.name}. Total markers: ${markersRef.current.length}`);
          } else {
            console.error(`❌ Failed to create marker for: ${business.name}`);
          }

        } catch (error) {
          console.error('❌ Error adding marker for', business.name, ':', error);
        }
      }

      console.log('🔄 Final marker count:', markersRef.current.length);
      
      // Handle map centering after all markers are added
      if (markersRef.current.length === 1) {
        const business = validBusinesses[0];
        console.log('🎯 Single business detected, centering map on:', business.name);
        
        setTimeout(() => {
          if (map) {
            map.panTo({ lat: Number(business.latitude), lng: Number(business.longitude) });
            map.setZoom(15);
          }
        }, 500);
      } else if (markersRef.current.length > 1) {
        console.log('🗺️ Multiple businesses detected, fitting bounds');
        setTimeout(() => {
          if (map) {
            fitMapToBounds(map, validBusinesses, {
              padding: 50,
              maxZoom: 15
            });
          }
        }, 500);
      }
    };

    // Add markers immediately
    console.log('✅ Adding markers immediately');
    addMarkersToMap();

    // Cleanup function
    return () => {
      console.log('🧹 Cleaning up', markersRef.current.length, 'markers');
      markersRef.current.forEach(marker => {
        try {
          marker.setMap(null);
        } catch (error) {
          console.warn('Error during cleanup:', error);
        }
      });
      markersRef.current = [];
    };
  }, [map, validBusinesses, onMarkerClick]);

  return markersRef.current;
};

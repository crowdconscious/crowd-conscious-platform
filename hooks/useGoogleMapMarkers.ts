
import { useEffect, useRef } from 'react';
import { BrandLocation } from '@/types/brand';
import { createBrandMarker, fitMapToBounds } from '@/utils/googleMapMarkers';
import { useValidBrandes } from './useValidBrandes';

export const useGoogleMapMarkers = (
  map: google.maps.Map | null,
  brandes: BrandLocation[],
  onMarkerClick: (brand: BrandLocation) => void
) => {
  const markersRef = useRef<google.maps.Marker[]>([]);
  const validBrandes = useValidBrandes(brandes);

  useEffect(() => {
    console.log('🗺️ useGoogleMapMarkers effect triggered', {
      mapExists: !!map,
      totalBrandes: brandes.length,
      validBrandesCount: validBrandes.length,
      validBrandes: validBrandes.map(b => ({ 
        name: b.name, 
        lat: b.latitude, 
        lng: b.longitude 
      }))
    });

    if (!map) {
      console.log('❌ Map is null, cannot add markers');
      return;
    }

    if (!validBrandes.length) {
      console.log('❌ No valid brandes to show markers for');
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
      console.log('🎯 Starting to add markers for', validBrandes.length, 'brandes');
      
      // Add markers for each brand
      for (const brand of validBrandes) {
        try {
          console.log(`🎯 Creating marker for: ${brand.name} at [${brand.longitude}, ${brand.latitude}]`);
          
          const marker = await createBrandMarker(brand, map, onMarkerClick);
          
          if (marker) {
            markersRef.current.push(marker);
            console.log(`✅ Successfully added marker for: ${brand.name}. Total markers: ${markersRef.current.length}`);
          } else {
            console.error(`❌ Failed to create marker for: ${brand.name}`);
          }

        } catch (error) {
          console.error('❌ Error adding marker for', brand.name, ':', error);
        }
      }

      console.log('🔄 Final marker count:', markersRef.current.length);
      
      // Handle map centering after all markers are added
      if (markersRef.current.length === 1) {
        const brand = validBrandes[0];
        console.log('🎯 Single brand detected, centering map on:', brand.name);
        
        setTimeout(() => {
          if (map) {
            map.panTo({ lat: Number(brand.latitude), lng: Number(brand.longitude) });
            map.setZoom(15);
          }
        }, 500);
      } else if (markersRef.current.length > 1) {
        console.log('🗺️ Multiple brandes detected, fitting bounds');
        setTimeout(() => {
          if (map) {
            fitMapToBounds(map, validBrandes, {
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
  }, [map, validBrandes, onMarkerClick]);

  return markersRef.current;
};

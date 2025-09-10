
import { useEffect, useRef, useCallback } from 'react';
import { BusinessLocation } from '@/types/business';
import { createBusinessMarker, fitMapToBounds } from '@/utils/googleMapMarkers';
import { useValidBusinesses } from './useValidBusinesses';

export const useOptimizedMapMarkers = (
  map: google.maps.Map | null,
  businesses: BusinessLocation[],
  onMarkerClick: (business: BusinessLocation) => void
) => {
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const lastBusinessIds = useRef<string[]>([]);
  const isUpdatingRef = useRef(false);
  const validBusinesses = useValidBusinesses(businesses);

  // Stabilize the marker click handler to prevent re-renders
  const stableMarkerClickHandler = useCallback((business: BusinessLocation) => {
    console.log('📍 Marker clicked (optimized):', business.name);
    // Prevent multiple rapid clicks
    if (isUpdatingRef.current) {
      console.log('⏸️ Click ignored - update in progress');
      return;
    }
    onMarkerClick(business);
  }, [onMarkerClick]);

  // Optimized marker management with debouncing
  useEffect(() => {
    if (!map || !validBusinesses.length || isUpdatingRef.current) {
      console.log('🗺️ Skipping marker update - conditions not met');
      return;
    }

    const currentBusinessIds = validBusinesses.map(b => b.id);
    const previousBusinessIds = lastBusinessIds.current;

    // More efficient change detection
    const businessesChanged = 
      currentBusinessIds.length !== previousBusinessIds.length ||
      !currentBusinessIds.every((id, index) => id === previousBusinessIds[index]);

    if (!businessesChanged) {
      console.log('🔄 No business changes detected, skipping marker update');
      return;
    }

    // Set updating flag to prevent concurrent updates
    isUpdatingRef.current = true;
    console.log('🎯 Starting optimized marker update for', validBusinesses.length, 'businesses');

    // Clean up existing markers efficiently
    const existingMarkers = Array.from(markersRef.current.entries());
    const currentIds = new Set(currentBusinessIds);
    
    existingMarkers.forEach(([businessId, marker]) => {
      if (!currentIds.has(businessId)) {
        try {
          marker.setMap(null);
          markersRef.current.delete(businessId);
        } catch (error) {
          console.warn('Error removing marker:', error);
        }
      }
    });

    // Add new markers with error handling
    const addMarkersSequentially = async () => {
      try {
        for (const business of validBusinesses) {
          if (markersRef.current.has(business.id)) {
            continue; // Skip existing markers
          }

          try {
            const marker = await createBusinessMarker(business, map, stableMarkerClickHandler);
            if (marker) {
              markersRef.current.set(business.id, marker);
              console.log('✅ Added marker for:', business.name);
            }
          } catch (error) {
            console.error('❌ Error creating marker for', business.name, ':', error);
          }
        }

        // Handle map bounds after all markers are processed
        const markerCount = markersRef.current.size;
        if (markerCount === 1) {
          const business = validBusinesses[0];
          setTimeout(() => {
            if (map && business.latitude && business.longitude && !isUpdatingRef.current) {
              map.panTo({ lat: Number(business.latitude), lng: Number(business.longitude) });
              map.setZoom(15);
            }
          }, 100);
        } else if (markerCount > 1) {
          setTimeout(() => {
            if (map && !isUpdatingRef.current) {
              fitMapToBounds(map, validBusinesses, {
                padding: 50,
                maxZoom: 15
              });
            }
          }, 100);
        }

        console.log('✅ Marker update completed. Total markers:', markerCount);
      } catch (error) {
        console.error('❌ Error in marker update process:', error);
      } finally {
        // Reset updating flag
        isUpdatingRef.current = false;
        lastBusinessIds.current = currentBusinessIds;
      }
    };

    addMarkersSequentially();

    // Cleanup function
    return () => {
      if (isUpdatingRef.current) {
        console.log('🧹 Cleanup during active update');
        isUpdatingRef.current = false;
      }
    };
  }, [map, validBusinesses, stableMarkerClickHandler]);

  const clearMarkers = useCallback(() => {
    console.log('🗑️ Clearing all markers');
    markersRef.current.forEach(marker => {
      try {
        marker.setMap(null);
      } catch (error) {
        console.warn('Error clearing marker:', error);
      }
    });
    markersRef.current.clear();
    lastBusinessIds.current = [];
  }, []);

  return {
    markersCount: markersRef.current.size,
    clearMarkers,
    isUpdating: isUpdatingRef.current
  };
};

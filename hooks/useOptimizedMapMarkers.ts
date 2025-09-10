
import { useEffect, useRef, useCallback } from 'react';
import { BrandLocation } from '@/types/brand';
import { createBrandMarker, fitMapToBounds } from '@/utils/googleMapMarkers';
import { useValidBrandes } from './useValidBrandes';

export const useOptimizedMapMarkers = (
  map: google.maps.Map | null,
  brandes: BrandLocation[],
  onMarkerClick: (brand: BrandLocation) => void
) => {
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const lastBrandIds = useRef<string[]>([]);
  const isUpdatingRef = useRef(false);
  const validBrandes = useValidBrandes(brandes);

  // Stabilize the marker click handler to prevent re-renders
  const stableMarkerClickHandler = useCallback((brand: BrandLocation) => {
    console.log('📍 Marker clicked (optimized):', brand.name);
    // Prevent multiple rapid clicks
    if (isUpdatingRef.current) {
      console.log('⏸️ Click ignored - update in progress');
      return;
    }
    onMarkerClick(brand);
  }, [onMarkerClick]);

  // Optimized marker management with debouncing
  useEffect(() => {
    if (!map || !validBrandes.length || isUpdatingRef.current) {
      console.log('🗺️ Skipping marker update - conditions not met');
      return;
    }

    const currentBrandIds = validBrandes.map(b => b.id);
    const previousBrandIds = lastBrandIds.current;

    // More efficient change detection
    const brandesChanged = 
      currentBrandIds.length !== previousBrandIds.length ||
      !currentBrandIds.every((id, index) => id === previousBrandIds[index]);

    if (!brandesChanged) {
      console.log('🔄 No brand changes detected, skipping marker update');
      return;
    }

    // Set updating flag to prevent concurrent updates
    isUpdatingRef.current = true;
    console.log('🎯 Starting optimized marker update for', validBrandes.length, 'brandes');

    // Clean up existing markers efficiently
    const existingMarkers = Array.from(markersRef.current.entries());
    const currentIds = new Set(currentBrandIds);
    
    existingMarkers.forEach(([brandId, marker]) => {
      if (!currentIds.has(brandId)) {
        try {
          marker.setMap(null);
          markersRef.current.delete(brandId);
        } catch (error) {
          console.warn('Error removing marker:', error);
        }
      }
    });

    // Add new markers with error handling
    const addMarkersSequentially = async () => {
      try {
        for (const brand of validBrandes) {
          if (markersRef.current.has(brand.id)) {
            continue; // Skip existing markers
          }

          try {
            const marker = await createBrandMarker(brand, map, stableMarkerClickHandler);
            if (marker) {
              markersRef.current.set(brand.id, marker);
              console.log('✅ Added marker for:', brand.name);
            }
          } catch (error) {
            console.error('❌ Error creating marker for', brand.name, ':', error);
          }
        }

        // Handle map bounds after all markers are processed
        const markerCount = markersRef.current.size;
        if (markerCount === 1) {
          const brand = validBrandes[0];
          setTimeout(() => {
            if (map && brand.latitude && brand.longitude && !isUpdatingRef.current) {
              map.panTo({ lat: Number(brand.latitude), lng: Number(brand.longitude) });
              map.setZoom(15);
            }
          }, 100);
        } else if (markerCount > 1) {
          setTimeout(() => {
            if (map && !isUpdatingRef.current) {
              fitMapToBounds(map, validBrandes, {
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
        lastBrandIds.current = currentBrandIds;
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
  }, [map, validBrandes, stableMarkerClickHandler]);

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
    lastBrandIds.current = [];
  }, []);

  return {
    markersCount: markersRef.current.size,
    clearMarkers,
    isUpdating: isUpdatingRef.current
  };
};

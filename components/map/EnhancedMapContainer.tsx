
import React from 'react';
import { MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import MapLegend from './MapLegend';

interface EnhancedMapContainerProps {
  mapContainer: React.RefObject<HTMLDivElement>;
  isMapLoading: boolean;
  mapError: string | null;
  isBusinessesLoading: boolean;
  markersCount: number;
  filteredBusinessesCount: number;
  map: google.maps.Map | null;
  filteredBusinesses: any[];
  onRetryMapLoad?: () => void;
}

const EnhancedMapContainer: React.FC<EnhancedMapContainerProps> = ({
  mapContainer,
  isMapLoading,
  mapError,
  isBusinessesLoading,
  markersCount,
  filteredBusinessesCount,
  map,
  filteredBusinesses,
  onRetryMapLoad
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-green-200 h-96 relative">
      <div ref={mapContainer} className="w-full h-full" id="enhanced-google-map" />
      
      {/* Enhanced loading overlay */}
      {isMapLoading && (
        <div className="absolute inset-0 bg-white/95 flex items-center justify-center z-10">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-green-500 animate-spin" />
              <MapPin className="w-6 h-6 text-green-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-700">Loading Interactive Map</div>
              <div className="text-sm text-gray-500">Setting up your location experience...</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Enhanced error overlay */}
      {mapError && (
        <div className="absolute inset-0 bg-gray-50 dark:bg-gray-800 flex items-center justify-center z-10 p-4">
          <Alert className="max-w-md border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="font-medium mb-2">Map Loading Issue</div>
              <div className="text-sm mb-3">{mapError}</div>
              {onRetryMapLoad && (
                <button
                  onClick={onRetryMapLoad}
                  className="text-sm bg-orange-600 text-white px-3 py-1 rounded hover:bg-orange-700 transition-colors"
                >
                  Retry Loading Map
                </button>
              )}
            </AlertDescription>
          </Alert>
        </div>
      )}
      
      {/* Business loading indicator */}
      {isBusinessesLoading && !isMapLoading && (
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg z-20 border border-green-200">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-4 h-4 text-green-500 animate-spin" />
            <span className="text-sm font-medium text-gray-700">Updating locations...</span>
          </div>
        </div>
      )}

      {/* Enhanced status display */}
      {!isMapLoading && !isBusinessesLoading && map && (
        <div className="absolute bottom-4 left-4 bg-black/80 text-white rounded-lg p-3 shadow-lg z-20 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-green-400 font-medium">Map Status</div>
              <div>Ready & Interactive</div>
            </div>
            <div>
              <div className="text-blue-400 font-medium">Locations</div>
              <div>{markersCount} of {filteredBusinessesCount} shown</div>
            </div>
          </div>
          {filteredBusinesses.length > 0 && (
            <div className="mt-2 pt-2 border-t border-gray-600">
              <div className="text-yellow-400 text-xs">
                Sample: {filteredBusinesses[0].name}
              </div>
            </div>
          )}
        </div>
      )}

      {/* No locations message */}
      {!isMapLoading && !isBusinessesLoading && filteredBusinessesCount === 0 && (
        <div className="absolute inset-0 bg-white/90 flex items-center justify-center z-10">
          <div className="text-center text-gray-500">
            <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <div className="font-medium">No locations found</div>
            <div className="text-sm">Try adjusting your search filters</div>
          </div>
        </div>
      )}

      {/* Legend */}
      {!isMapLoading && map && (
        <div className="absolute bottom-4 right-4 z-20">
          <MapLegend />
        </div>
      )}
    </div>
  );
};

export default EnhancedMapContainer;

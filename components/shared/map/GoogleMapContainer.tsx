
import React from 'react';

interface GoogleMapContainerProps {
  mapContainer: React.RefObject<HTMLDivElement>;
  isMapLoading: boolean;
  mapError: string | null;
  isBrandesLoading: boolean;
  markersCount: number;
  filteredBrandesCount: number;
  map: google.maps.Map | null;
  filteredBrandes: any[];
}

const GoogleMapContainer: React.FC<GoogleMapContainerProps> = ({
  mapContainer,
  isMapLoading,
  mapError,
  isBrandesLoading,
  markersCount,
  filteredBrandesCount,
  map,
  filteredBrandes
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-green-200 h-96 relative">
      <div ref={mapContainer} className="w-full h-full" id="google-map" />
      
      {/* Loading overlay */}
      {isMapLoading && (
        <div className="absolute inset-0 bg-white/90 flex items-center justify-center z-10">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-gray-600 font-medium">Initializing map...</div>
          </div>
        </div>
      )}
      
      {/* Error overlay */}
      {mapError && (
        <div className="absolute top-4 right-4 bg-orange-50 border border-orange-200 rounded-lg p-3 shadow-md max-w-xs z-20">
          <div className="flex items-start space-x-2">
            <div className="w-4 h-4 border-2 border-orange-500 rounded-full flex-shrink-0 mt-0.5"></div>
            <span className="text-sm text-orange-700">{mapError}</span>
          </div>
        </div>
      )}
      
      {/* Loading overlay for brandes */}
      {isBrandesLoading && (
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-md z-20">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-gray-600">Loading brandes...</span>
          </div>
        </div>
      )}

      {/* Debug info overlay */}
      {!isMapLoading && !isBrandesLoading && (
        <div className="absolute bottom-4 left-4 bg-black/80 text-white rounded-lg p-2 shadow-md z-20 text-xs">
          <div>Map: {map ? 'Ready' : 'Initializing'}</div>
          <div>Brandes: {filteredBrandesCount}</div>
          <div>Markers: {markersCount}</div>
          {filteredBrandes.length > 0 && (
            <div className="mt-1 text-green-400">
              Sample: {filteredBrandes[0].name} ({filteredBrandes[0].latitude}, {filteredBrandes[0].longitude})
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GoogleMapContainer;

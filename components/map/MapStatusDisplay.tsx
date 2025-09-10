
import React from 'react';
import { BusinessLocation } from '@/types/business';

interface MapStatusDisplayProps {
  filteredBusinessesCount: number;
  totalBusinessesCount: number;
  selectedLocation: BusinessLocation | null;
}

const MapStatusDisplay: React.FC<MapStatusDisplayProps> = ({
  filteredBusinessesCount,
  totalBusinessesCount,
  selectedLocation
}) => {
  return (
    <div className="text-center text-sm text-gray-400">
      Showing {filteredBusinessesCount} of {totalBusinessesCount} businesses
      {selectedLocation && (
        <span className="text-green-500 ml-2">• {selectedLocation.name} selected</span>
      )}
    </div>
  );
};

export default MapStatusDisplay;

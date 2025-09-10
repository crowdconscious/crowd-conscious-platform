
import React from 'react';
import { BrandLocation } from '@/types/brand';

interface MapStatusDisplayProps {
  filteredBrandesCount: number;
  totalBrandesCount: number;
  selectedLocation: BrandLocation | null;
}

const MapStatusDisplay: React.FC<MapStatusDisplayProps> = ({
  filteredBrandesCount,
  totalBrandesCount,
  selectedLocation
}) => {
  return (
    <div className="text-center text-sm text-gray-400">
      Showing {filteredBrandesCount} of {totalBrandesCount} brandes
      {selectedLocation && (
        <span className="text-green-500 ml-2">• {selectedLocation.name} selected</span>
      )}
    </div>
  );
};

export default MapStatusDisplay;


import React from 'react';
import { Star } from 'lucide-react';
import { BrandLocation } from '@/types/brand';

interface BrandHeaderProps {
  brand: BrandLocation;
}

const BrandHeader: React.FC<BrandHeaderProps> = ({ brand }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <h3 className="text-xl font-bold text-gray-800">{brand.name}</h3>
        <div className="flex items-center space-x-1">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium text-gray-600">{brand.rating}</span>
        </div>
      </div>
      
      <div className="space-y-2">
        <span className="inline-block bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
          {brand.brand_categories?.name || 'General'}
        </span>
        <p className="text-gray-600 text-sm">{brand.description}</p>
      </div>
    </div>
  );
};

export default BrandHeader;

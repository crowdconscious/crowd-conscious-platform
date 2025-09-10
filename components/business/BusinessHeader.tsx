
import React from 'react';
import { Star } from 'lucide-react';
import { BusinessLocation } from '@/types/business';

interface BusinessHeaderProps {
  business: BusinessLocation;
}

const BusinessHeader: React.FC<BusinessHeaderProps> = ({ business }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <h3 className="text-xl font-bold text-gray-800">{business.name}</h3>
        <div className="flex items-center space-x-1">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium text-gray-600">{business.rating}</span>
        </div>
      </div>
      
      <div className="space-y-2">
        <span className="inline-block bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
          {business.business_categories?.name || 'General'}
        </span>
        <p className="text-gray-600 text-sm">{business.description}</p>
      </div>
    </div>
  );
};

export default BusinessHeader;

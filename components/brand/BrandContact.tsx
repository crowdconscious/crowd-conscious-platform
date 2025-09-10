
import React from 'react';
import { ExternalLink, Phone, Globe } from 'lucide-react';
import { BrandLocation } from '@/types/brand';

interface BrandContactProps {
  brand: BrandLocation;
}

const BrandContact: React.FC<BrandContactProps> = ({ brand }) => {
  return (
    <div className="pt-4 border-t border-gray-200">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          {brand.phone && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Phone size={14} />
              <span>{brand.phone}</span>
            </div>
          )}
          {brand.website && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Globe size={14} />
              <span>{brand.website}</span>
            </div>
          )}
        </div>
        {brand.website && (
          <button 
            onClick={() => window.open(`https://${brand.website}`, '_blank')}
            className="flex items-center space-x-1 text-green-600 hover:text-green-700 transition-colors"
          >
            <ExternalLink size={14} />
            <span className="text-sm font-medium">Visit</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default BrandContact;

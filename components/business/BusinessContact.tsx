
import React from 'react';
import { ExternalLink, Phone, Globe } from 'lucide-react';
import { BusinessLocation } from '@/types/business';

interface BusinessContactProps {
  business: BusinessLocation;
}

const BusinessContact: React.FC<BusinessContactProps> = ({ business }) => {
  return (
    <div className="pt-4 border-t border-gray-200">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          {business.phone && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Phone size={14} />
              <span>{business.phone}</span>
            </div>
          )}
          {business.website && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Globe size={14} />
              <span>{business.website}</span>
            </div>
          )}
        </div>
        {business.website && (
          <button 
            onClick={() => window.open(`https://${business.website}`, '_blank')}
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

export default BusinessContact;

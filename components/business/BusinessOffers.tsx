
import React from 'react';
import { BusinessLocation } from '@/types/business';

interface BusinessOffersProps {
  offers: BusinessLocation['business_offers'];
}

const BusinessOffers: React.FC<BusinessOffersProps> = ({ offers }) => {
  if (!offers || offers.length === 0) return null;

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-gray-800">Member Offers</h4>
      <ul className="space-y-1">
        {offers.map((offer, index) => (
          <li key={index} className="text-sm text-gray-600 flex items-start">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
            {offer.title}: {offer.description}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BusinessOffers;

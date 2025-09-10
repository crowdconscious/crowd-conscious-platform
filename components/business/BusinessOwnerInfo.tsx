
import React from 'react';
import { User } from 'lucide-react';

interface BusinessOwnerInfoProps {
  ownerProfile: {
    name: string;
    avatar_url?: string;
  } | null;
}

const BusinessOwnerInfo: React.FC<BusinessOwnerInfoProps> = ({ ownerProfile }) => {
  if (!ownerProfile) return null;

  return (
    <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
        {ownerProfile.avatar_url ? (
          <img 
            src={ownerProfile.avatar_url} 
            alt={ownerProfile.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <User size={16} className="text-gray-400" />
        )}
      </div>
      <span className="text-sm font-medium text-gray-700">Owned by {ownerProfile.name}</span>
    </div>
  );
};

export default BusinessOwnerInfo;

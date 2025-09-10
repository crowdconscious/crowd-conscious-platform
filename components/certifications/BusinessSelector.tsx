
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building, User } from 'lucide-react';
import { BusinessLocation } from '@/hooks/useCertificationApplications';

interface BusinessSelectorProps {
  userBusinesses: BusinessLocation[];
  selectedBusiness: string;
  onValueChange: (value: string) => void;
}

const BusinessSelector: React.FC<BusinessSelectorProps> = ({
  userBusinesses,
  selectedBusiness,
  onValueChange,
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">Select Business/Profile</label>
      <Select value={selectedBusiness} onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a business or your profile..." />
        </SelectTrigger>
        <SelectContent>
          {userBusinesses.map((business) => (
            <SelectItem key={business.id} value={business.id}>
              <div className="flex items-center space-x-2">
                {business.id.startsWith('profile-') ? (
                  <User className="w-4 h-4 text-blue-500" />
                ) : (
                  <Building className="w-4 h-4 text-green-500" />
                )}
                <span>{business.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {userBusinesses.length === 0 && (
        <p className="text-sm text-gray-500">
          Complete your business profile to apply for certifications.
        </p>
      )}
    </div>
  );
};

export default BusinessSelector;

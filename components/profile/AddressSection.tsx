
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ProfileData {
  full_name: string;
  email: string;
  phone_number: string;
  user_type: 'free' | 'pro';
  avatar_url: string;
  business_name: string;
  business_type: string;
  business_description: string;
  address: string;
  city: string;
  postal_code: string;
  interests: string[];
}

interface AddressSectionProps {
  profileData: ProfileData;
  onInputChange: (field: keyof ProfileData, value: string | string[]) => void;
}

const AddressSection: React.FC<AddressSectionProps> = ({ profileData, onInputChange }) => {
  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-gray-200">Address Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city" className="text-gray-300">City</Label>
          <Input
            id="city"
            value={profileData.city}
            onChange={(e) => onInputChange('city', e.target.value)}
            placeholder="Enter your city"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="postalCode" className="text-gray-300">Postal Code</Label>
          <Input
            id="postalCode"
            value={profileData.postal_code}
            onChange={(e) => onInputChange('postal_code', e.target.value)}
            placeholder="Enter your postal code"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
      </div>
    </div>
  );
};

export default AddressSection;

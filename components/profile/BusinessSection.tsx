
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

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

interface BusinessSectionProps {
  profileData: ProfileData;
  onInputChange: (field: keyof ProfileData, value: string | string[]) => void;
}

const BusinessSection: React.FC<BusinessSectionProps> = ({ profileData, onInputChange }) => {
  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-gray-200">Business Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="businessName" className="text-gray-300">Business Name</Label>
          <Input
            id="businessName"
            value={profileData.business_name}
            onChange={(e) => onInputChange('business_name', e.target.value)}
            placeholder="Enter your business name"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="businessType" className="text-gray-300">Business Type</Label>
          <Input
            id="businessType"
            value={profileData.business_type}
            onChange={(e) => onInputChange('business_type', e.target.value)}
            placeholder="e.g., Restaurant, Retail, Service"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="businessDescription" className="text-gray-300">Business Description</Label>
        <Textarea
          id="businessDescription"
          value={profileData.business_description}
          onChange={(e) => onInputChange('business_description', e.target.value)}
          placeholder="Describe your business..."
          rows={3}
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="address" className="text-gray-300">Business Address</Label>
        <Input
          id="address"
          value={profileData.address}
          onChange={(e) => onInputChange('address', e.target.value)}
          placeholder="Enter your business address"
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>
    </div>
  );
};

export default BusinessSection;

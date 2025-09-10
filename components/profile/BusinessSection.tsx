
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
  brand_name: string;
  brand_type: string;
  brand_description: string;
  address: string;
  city: string;
  postal_code: string;
  interests: string[];
}

interface BrandSectionProps {
  profileData: ProfileData;
  onInputChange: (field: keyof ProfileData, value: string | string[]) => void;
}

const BrandSection: React.FC<BrandSectionProps> = ({ profileData, onInputChange }) => {
  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-gray-200">Brand Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="brandName" className="text-gray-300">Brand Name</Label>
          <Input
            id="brandName"
            value={profileData.brand_name}
            onChange={(e) => onInputChange('brand_name', e.target.value)}
            placeholder="Enter your brand name"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="brandType" className="text-gray-300">Brand Type</Label>
          <Input
            id="brandType"
            value={profileData.brand_type}
            onChange={(e) => onInputChange('brand_type', e.target.value)}
            placeholder="e.g., Restaurant, Retail, Service"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="brandDescription" className="text-gray-300">Brand Description</Label>
        <Textarea
          id="brandDescription"
          value={profileData.brand_description}
          onChange={(e) => onInputChange('brand_description', e.target.value)}
          placeholder="Describe your brand..."
          rows={3}
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="address" className="text-gray-300">Brand Address</Label>
        <Input
          id="address"
          value={profileData.address}
          onChange={(e) => onInputChange('address', e.target.value)}
          placeholder="Enter your brand address"
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>
    </div>
  );
};

export default BrandSection;

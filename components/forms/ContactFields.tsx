
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LocationData } from '@/types/location';

interface ContactFieldsProps {
  locationData: LocationData;
  onInputChange: (field: keyof LocationData, value: string) => void;
}

const ContactFields: React.FC<ContactFieldsProps> = ({ locationData, onInputChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="phone" className="text-gray-700">Phone</Label>
        <Input
          id="phone"
          value={locationData.phone}
          onChange={(e) => onInputChange('phone', e.target.value)}
          placeholder="(555) 123-4567"
          className="border-gray-300 focus:border-green-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="website" className="text-gray-700">Website</Label>
        <Input
          id="website"
          value={locationData.website}
          onChange={(e) => onInputChange('website', e.target.value)}
          placeholder="www.yourbusiness.com"
          className="border-gray-300 focus:border-green-500"
        />
      </div>
    </div>
  );
};

export default ContactFields;

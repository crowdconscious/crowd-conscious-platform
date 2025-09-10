
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LocationData } from '@/types/location';

interface AddressFieldsProps {
  locationData: LocationData;
  onInputChange: (field: keyof LocationData, value: string) => void;
}

const AddressFields: React.FC<AddressFieldsProps> = ({ locationData, onInputChange }) => {
  return (
    <div className="space-y-4">
      <h4 className="text-lg font-semibold text-gray-800">Business Address</h4>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="streetNumber" className="text-gray-700">Street Number *</Label>
          <Input
            id="streetNumber"
            value={locationData.streetNumber}
            onChange={(e) => onInputChange('streetNumber', e.target.value)}
            placeholder="123"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="streetName" className="text-gray-700">Street Name *</Label>
          <Input
            id="streetName"
            value={locationData.streetName}
            onChange={(e) => onInputChange('streetName', e.target.value)}
            placeholder="Main Street"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city" className="text-gray-700">City *</Label>
          <Input
            id="city"
            value={locationData.city}
            onChange={(e) => onInputChange('city', e.target.value)}
            placeholder="e.g. Toronto"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="postalCode" className="text-gray-700">Postal Code *</Label>
          <Input
            id="postalCode"
            value={locationData.postalCode}
            onChange={(e) => onInputChange('postalCode', e.target.value.toUpperCase())}
            placeholder="A1A 1A1"
            required
            maxLength={10}
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
        <p className="text-sm text-green-700">
          <strong>📍 Automatic Coordinates:</strong> The system will automatically find the latitude and longitude for your business based on the address you provide.
        </p>
      </div>
    </div>
  );
};

export default AddressFields;

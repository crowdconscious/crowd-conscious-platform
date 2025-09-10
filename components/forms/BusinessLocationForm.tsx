
import React from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AddressAutocomplete from './AddressAutocomplete';
import EnhancedAddressFields from './EnhancedAddressFields';
import ContactFields from './ContactFields';
import { LocationData } from '@/types/location';

interface BusinessLocationFormProps {
  locationData: LocationData;
  isSubmitting: boolean;
  onInputChange: (field: keyof LocationData, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BusinessLocationForm: React.FC<BusinessLocationFormProps> = ({
  locationData,
  isSubmitting,
  onInputChange,
  onSubmit
}) => {
  const handleAddressSelect = (place: google.maps.places.PlaceResult) => {
    console.log('Address selected from autocomplete:', place);
    // Additional handling can be added here if needed
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-gray-700">Business Name *</Label>
          <Input
            id="name"
            value={locationData.name}
            onChange={(e) => onInputChange('name', e.target.value)}
            placeholder="Enter business name"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-700">Email *</Label>
          <Input
            id="email"
            type="email"
            value={locationData.email}
            onChange={(e) => onInputChange('email', e.target.value)}
            placeholder="business@example.com"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-gray-700">Description</Label>
        <Textarea
          id="description"
          value={locationData.description}
          onChange={(e) => onInputChange('description', e.target.value)}
          placeholder="Describe your business and sustainability practices..."
          rows={3}
          className="border-gray-300 focus:border-green-500 text-black"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Business Address</h3>
        
        {/* Address Autocomplete */}
        <AddressAutocomplete 
          locationData={locationData}
          onInputChange={onInputChange}
          onAddressSelect={handleAddressSelect}
        />
        
        {/* Enhanced Address Fields */}
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 rounded-lg p-4">
          <h4 className="text-md font-medium text-gray-700 mb-3">Address Details</h4>
          <EnhancedAddressFields 
            locationData={locationData}
            onInputChange={onInputChange}
          />
        </div>
      </div>

      <ContactFields 
        locationData={locationData}
        onInputChange={onInputChange}
      />

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
      >
        {isSubmitting ? (
          <div className="flex items-center space-x-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Adding Location...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Add Business Location</span>
          </div>
        )}
      </Button>
    </form>
  );
};

export default BusinessLocationForm;

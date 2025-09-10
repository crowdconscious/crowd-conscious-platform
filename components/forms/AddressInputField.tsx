
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LocationData } from '@/types/location';

interface AddressInputFieldProps {
  autocompleteRef: React.RefObject<HTMLInputElement>;
  locationData: LocationData;
  hasError: boolean;
  isGoogleMapsLoaded: boolean;
}

const AddressInputField: React.FC<AddressInputFieldProps> = ({
  autocompleteRef,
  locationData,
  hasError,
  isGoogleMapsLoaded
}) => {
  const buildCurrentAddress = () => {
    const parts = [];
    if (locationData.streetNumber) parts.push(locationData.streetNumber);
    if (locationData.streetName) parts.push(locationData.streetName);
    if (locationData.city) parts.push(locationData.city);
    if (locationData.postalCode) parts.push(locationData.postalCode);
    return parts.join(', ');
  };

  const isLoading = !isGoogleMapsLoaded && !hasError;

  return (
    <div className="space-y-2">
      <Label htmlFor="addressSearch" className="text-gray-700">
        Search Address *
        {isLoading && (
          <span className="text-xs text-blue-500 ml-2">(Loading suggestions...)</span>
        )}
        {hasError && (
          <span className="text-xs text-red-500 ml-2">(Manual entry only)</span>
        )}
      </Label>
      <Input
        ref={autocompleteRef}
        id="addressSearch"
        placeholder={hasError ? "Enter address manually below" : "Start typing your address..."}
        className="border-gray-300 focus:border-green-500 text-black"
        defaultValue={buildCurrentAddress()}
        disabled={!!hasError}
      />
      
      {!hasError && isGoogleMapsLoaded ? (
        <p className="text-xs text-green-600">
          💡 Start typing your address and select from the suggestions for automatic completion
        </p>
      ) : hasError ? (
        <p className="text-xs text-orange-600">
          ⚠️ Address suggestions unavailable. Please fill in the address fields manually below.
        </p>
      ) : (
        <p className="text-xs text-blue-600">
          ⏳ Loading address suggestions...
        </p>
      )}
    </div>
  );
};

export default AddressInputField;

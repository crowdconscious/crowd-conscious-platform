
import React from 'react';
import { LocationData } from '@/types/location';
import { useGoogleMapsScript } from '@/hooks/useGoogleMapsScript';
import { useAddressAutocomplete } from '@/hooks/useAddressAutocomplete';
import AddressStatusDisplay from './AddressStatusDisplay';
import AddressInputField from './AddressInputField';

interface AddressAutocompleteProps {
  locationData: LocationData;
  onInputChange: (field: keyof LocationData, value: string) => void;
  onAddressSelect?: (address: google.maps.places.PlaceResult) => void;
}

const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({
  locationData,
  onInputChange,
  onAddressSelect
}) => {
  const { isGoogleMapsLoaded, loadingError, isKeyLoading, keyError } = useGoogleMapsScript();
  
  const { autocompleteRef } = useAddressAutocomplete({
    isGoogleMapsLoaded,
    loadingError,
    onInputChange,
    onAddressSelect
  });

  const isLoading = isKeyLoading || (!isGoogleMapsLoaded && !loadingError);
  const hasError = keyError || loadingError;

  return (
    <div className="space-y-4">
      <AddressInputField
        autocompleteRef={autocompleteRef}
        locationData={locationData}
        hasError={!!hasError}
        isGoogleMapsLoaded={isGoogleMapsLoaded}
      />

      <AddressStatusDisplay
        isLoading={isLoading}
        hasError={!!hasError}
        error={hasError}
        isGoogleMapsLoaded={isGoogleMapsLoaded}
      />
    </div>
  );
};

export default AddressAutocomplete;


import { useRef, useEffect } from 'react';
import { LocationData } from '@/types/location';
import { useToast } from '@/hooks/use-toast';

interface UseAddressAutocompleteProps {
  isGoogleMapsLoaded: boolean;
  loadingError: string | null;
  onInputChange: (field: keyof LocationData, value: string) => void;
  onAddressSelect?: (address: google.maps.places.PlaceResult) => void;
}

export const useAddressAutocomplete = ({
  isGoogleMapsLoaded,
  loadingError,
  onInputChange,
  onAddressSelect
}: UseAddressAutocompleteProps) => {
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteInstance = useRef<google.maps.places.Autocomplete | null>(null);
  const { toast } = useToast();

  // Initialize autocomplete when Google Maps is loaded
  useEffect(() => {
    if (!isGoogleMapsLoaded || !autocompleteRef.current || autocompleteInstance.current || loadingError) {
      return;
    }

    console.log('Initializing Google Maps Autocomplete...');

    try {
      // Initialize the autocomplete with specific options
      autocompleteInstance.current = new google.maps.places.Autocomplete(
        autocompleteRef.current,
        {
          types: ['address'],
          fields: ['address_components', 'formatted_address', 'geometry', 'place_id'],
          componentRestrictions: { country: ['ca', 'mx'] } // Restrict to Canada and Mexico
        }
      );

      console.log('Autocomplete instance created successfully');

      // Add place changed listener
      const placeChangedListener = () => {
        const place = autocompleteInstance.current?.getPlace();
        
        console.log('Place selected:', place);
        
        if (!place || !place.address_components) {
          toast({
            title: "Invalid Address",
            description: "Please select a valid address from the suggestions.",
            variant: "destructive"
          });
          return;
        }

        // Parse address components
        const addressComponents = place.address_components;
        let streetNumber = '';
        let streetName = '';
        let city = '';
        let postalCode = '';

        addressComponents.forEach((component) => {
          const types = component.types;
          
          if (types.includes('street_number')) {
            streetNumber = component.long_name;
          }
          if (types.includes('route')) {
            streetName = component.long_name;
          }
          if (types.includes('locality') || types.includes('administrative_area_level_2')) {
            city = component.long_name;
          }
          if (types.includes('postal_code')) {
            postalCode = component.long_name;
          }
        });

        console.log('Parsed address components:', { streetNumber, streetName, city, postalCode });

        // Update form fields
        if (streetNumber) onInputChange('streetNumber', streetNumber);
        if (streetName) onInputChange('streetName', streetName);
        if (city) onInputChange('city', city);
        if (postalCode) onInputChange('postalCode', postalCode);

        // Call callback if provided
        if (onAddressSelect) {
          onAddressSelect(place);
        }

        toast({
          title: "Address Selected",
          description: `Address filled automatically: ${place.formatted_address}`,
        });
      };

      autocompleteInstance.current.addListener('place_changed', placeChangedListener);

    } catch (error) {
      console.error('Error initializing autocomplete:', error);
      toast({
        title: "Autocomplete Error",
        description: "Failed to initialize address suggestions. You can still enter the address manually.",
        variant: "destructive"
      });
    }
  }, [isGoogleMapsLoaded, onInputChange, onAddressSelect, toast, loadingError]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (autocompleteInstance.current) {
        console.log('Cleaning up autocomplete listeners');
        google.maps.event.clearInstanceListeners(autocompleteInstance.current);
      }
    };
  }, []);

  return { autocompleteRef };
};

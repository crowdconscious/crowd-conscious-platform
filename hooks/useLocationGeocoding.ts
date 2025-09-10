
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { geocodeAddress, buildGeocodingAddress } from '@/utils/geocodingUtils';
import { LocationData } from '@/types/location';

export const useLocationGeocoding = () => {
  const { toast } = useToast();

  const geocodeLocationData = async (locationData: LocationData) => {
    const geocodingAddress = buildGeocodingAddress(locationData);
    
    console.log('Attempting to geocode address:', geocodingAddress);
    
    const coordinates = await geocodeAddress(geocodingAddress);
    
    if (coordinates) {
      toast({
        title: "Address Verified!",
        description: `Location found: ${coordinates.lat.toFixed(6)}, ${coordinates.lng.toFixed(6)}`,
      });
      console.log('Coordinates found:', coordinates);
      return coordinates;
    } else {
      // Try with a simpler address format
      const simpleAddress = `${locationData.streetNumber} ${locationData.streetName}, ${locationData.city}`;
      console.log('Trying simpler address format:', simpleAddress);
      const simpleCoordinates = await geocodeAddress(simpleAddress);
      
      if (simpleCoordinates) {
        toast({
          title: "Address Found!",
          description: `Location verified with simplified address`,
        });
        return simpleCoordinates;
      } else {
        toast({
          title: "Address Location",
          description: "Could not find exact coordinates. The business will be added but may need manual location adjustment.",
          variant: "destructive"
        });
        return null;
      }
    }
  };

  return { geocodeLocationData };
};


import { LocationData } from '@/types/location';

export const validateLocationData = (locationData: LocationData) => {
  const errors: string[] = [];

  if (!locationData.name.trim()) {
    errors.push("Business Name Required - Please provide a business name.");
  }

  if (!locationData.streetNumber.trim() || !locationData.streetName.trim() || 
      !locationData.city.trim() || !locationData.postalCode.trim()) {
    errors.push("Complete Address Required - Please provide street number, street name, city, and postal code.");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const buildFullAddress = (locationData: LocationData): string => {
  const { streetNumber, streetName, city, postalCode } = locationData;
  const streetAddress = `${streetNumber} ${streetName}`.trim();
  return `${streetAddress}, ${city}, ${postalCode}`.trim();
};

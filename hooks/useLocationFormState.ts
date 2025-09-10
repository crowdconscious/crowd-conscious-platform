
import { useState } from 'react';
import { LocationData } from '@/types/location';

const initialLocationData: LocationData = {
  name: '',
  description: '',
  streetNumber: '',
  streetName: '',
  city: '',
  postalCode: '',
  phone: '',
  website: '',
  email: ''
};

export const useLocationFormState = () => {
  const [locationData, setLocationData] = useState<LocationData>(initialLocationData);

  const handleInputChange = (field: keyof LocationData, value: string) => {
    setLocationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetForm = () => {
    setLocationData(initialLocationData);
  };

  return {
    locationData,
    handleInputChange,
    resetForm
  };
};

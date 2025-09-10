
import { useMemo } from 'react';
import { BusinessLocation } from '@/types/business';

export const useValidBusinesses = (businesses: BusinessLocation[]) => {
  return useMemo(() => {
    const filtered = businesses.filter(business => 
      business.latitude && 
      business.longitude && 
      !isNaN(Number(business.latitude)) && 
      !isNaN(Number(business.longitude))
    );
    
    console.log('Valid businesses for markers:', filtered.length);
    if (filtered.length > 0) {
      console.log('Sample business coordinates:', {
        name: filtered[0].name,
        lat: filtered[0].latitude,
        lng: filtered[0].longitude
      });
    }
    
    return filtered;
  }, [businesses]);
};

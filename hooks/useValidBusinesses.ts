
import { useMemo } from 'react';
import { BrandLocation } from '@/types/brand';

export const useValidBrandes = (brandes: BrandLocation[]) => {
  return useMemo(() => {
    const filtered = brandes.filter(brand => 
      brand.latitude && 
      brand.longitude && 
      !isNaN(Number(brand.latitude)) && 
      !isNaN(Number(brand.longitude))
    );
    
    console.log('Valid brandes for markers:', filtered.length);
    if (filtered.length > 0) {
      console.log('Sample brand coordinates:', {
        name: filtered[0].name,
        lat: filtered[0].latitude,
        lng: filtered[0].longitude
      });
    }
    
    return filtered;
  }, [brandes]);
};

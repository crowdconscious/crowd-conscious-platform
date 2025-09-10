
export interface Coordinates {
  lat: number;
  lng: number;
}

export const geocodeAddress = async (address: string): Promise<Coordinates | null> => {
  try {
    console.log('Geocoding address with Google Maps:', address);
    
    // Clean up the address for better geocoding results
    const cleanAddress = address
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/,\s*,/g, ','); // Remove double commas
    
    console.log('Cleaned address:', cleanAddress);
    
    // Use the Google Maps proxy edge function
    const proxyUrl = new URL('https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/google-maps-proxy');
    proxyUrl.searchParams.set('endpoint', 'geocode/json');
    proxyUrl.searchParams.set('query', cleanAddress);
    
    const response = await fetch(proxyUrl.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc`
      },
    });

    console.log('Geocoding response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Geocoding API error:', response.status, errorText);
      return null;
    }

    const data = await response.json();
    console.log('Geocoding response data:', data);
    
    if (data.results && data.results.length > 0 && data.status === 'OK') {
      const result = data.results[0];
      const location = result.geometry.location;
      
      console.log('Coordinates found:', { lat: location.lat, lng: location.lng });
      
      return { lat: location.lat, lng: location.lng };
    }
    
    console.log('No results found in geocoding response');
    return null;
  } catch (error) {
    console.error('Error geocoding address:', error);
    return null;
  }
};

// Helper function to build a more complete address for better geocoding
export const buildGeocodingAddress = (locationData: {
  streetNumber: string;
  streetName: string;
  city: string;
  postalCode: string;
}): string => {
  const { streetNumber, streetName, city, postalCode } = locationData;
  
  // Build address components
  const components = [];
  
  // Street address
  if (streetNumber.trim() && streetName.trim()) {
    components.push(`${streetNumber.trim()} ${streetName.trim()}`);
  } else if (streetName.trim()) {
    components.push(streetName.trim());
  }
  
  // City
  if (city.trim()) {
    components.push(city.trim());
  }
  
  // Postal code
  if (postalCode.trim()) {
    components.push(postalCode.trim());
  }
  
  const fullAddress = components.join(', ');
  console.log('Built geocoding address:', fullAddress);
  
  return fullAddress;
};

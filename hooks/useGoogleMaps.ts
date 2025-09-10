import { useState, useEffect } from 'react';

// Extend global window interface for Google Maps
declare global {
  interface Window {
    google: {
      maps: {
        Geocoder: new () => google.maps.Geocoder;
        GeocoderStatus: typeof google.maps.GeocoderStatus;
      };
    };
  }
}

// Google Maps API key from environment
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export const useGoogleMaps = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if API key is available
    if (!GOOGLE_MAPS_API_KEY) {
      setError('Google Maps API key is not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file.');
      return;
    }

    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      setIsLoaded(true);
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      setIsLoaded(true);
      setError(null);
    };
    
    script.onerror = () => {
      setError('Failed to load Google Maps API');
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup script if component unmounts
      const existingScript = document.querySelector(`script[src*="maps.googleapis.com"]`);
      if (existingScript) {
        document.head.removeChild(existingScript);
      }
    };
  }, []);

  return { isLoaded, error };
};

// Hook for geocoding addresses
export const useGeocoding = () => {
  const { isLoaded, error: mapsError } = useGoogleMaps();
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);

  const geocodeAddress = async (address: string) => {
    if (!isLoaded || !window.google?.maps) {
      throw new Error('Google Maps not loaded');
    }

    setIsGeocoding(true);
    setGeocodeError(null);

    try {
      const geocoder = new window.google.maps.Geocoder();
      
      return new Promise<{ lat: number; lng: number; formattedAddress: string }>((resolve, reject) => {
        geocoder.geocode({ address }, (results, status) => {
          setIsGeocoding(false);
          
          if (status === 'OK' && results && results[0]) {
            const location = results[0].geometry.location;
            resolve({
              lat: location.lat(),
              lng: location.lng(),
              formattedAddress: results[0].formatted_address
            });
          } else {
            const errorMessage = `Geocoding failed: ${status}`;
            setGeocodeError(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      });
    } catch (error) {
      setIsGeocoding(false);
      const errorMessage = error instanceof Error ? error.message : 'Unknown geocoding error';
      setGeocodeError(errorMessage);
      throw error;
    }
  };

  return {
    geocodeAddress,
    isGeocoding,
    geocodeError,
    isReady: isLoaded && !mapsError
  };
};
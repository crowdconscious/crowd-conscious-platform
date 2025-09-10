
import { useState, useEffect } from 'react';
import { useGoogleMapsApiKey } from './useGoogleMapsApiKey';

export const useGoogleMapsScript = () => {
  const [isGoogleMapsLoaded, setIsGoogleMapsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const { apiKey, isLoading: isKeyLoading, error: keyError } = useGoogleMapsApiKey();

  useEffect(() => {
    if (!apiKey || keyError) {
      if (keyError) {
        setLoadingError(keyError);
      }
      return;
    }

    console.log('Loading Google Maps script with API key...');
    
    // Check if Google Maps is already loaded
    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
      console.log('Google Maps already loaded');
      setIsGoogleMapsLoaded(true);
      setLoadingError(null);
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log('Google Maps script already loading, waiting...');
      
      const checkLoaded = () => {
        if (typeof google !== 'undefined' && google.maps && google.maps.places) {
          setIsGoogleMapsLoaded(true);
          setLoadingError(null);
        } else {
          setTimeout(checkLoaded, 100);
        }
      };
      checkLoaded();
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      console.log('Google Maps script loaded successfully');
      setIsGoogleMapsLoaded(true);
      setLoadingError(null);
    };

    script.onerror = () => {
      console.error('Failed to load Google Maps script');
      setLoadingError('Failed to load Google Maps. Please check your internet connection and try again.');
    };

    document.head.appendChild(script);

    return () => {
      // Don't remove script on cleanup as other components might need it
    };
  }, [apiKey, keyError]);

  return {
    isGoogleMapsLoaded,
    loadingError,
    isKeyLoading,
    keyError
  };
};

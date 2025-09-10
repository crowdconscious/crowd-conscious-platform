
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useGoogleMapsApiKey = () => {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchApiKey = async () => {
      try {
        console.log('Fetching Google Maps API key...');
        
        const { data, error: fetchError } = await supabase.functions.invoke('get-google-maps-key');
        
        if (!isMounted) return;

        if (fetchError) {
          console.error('Error fetching Google Maps API key:', fetchError);
          setError('Failed to load Google Maps configuration');
          setIsLoading(false);
          return;
        }

        if (data?.apiKey) {
          console.log('Google Maps API key fetched successfully');
          setApiKey(data.apiKey);
          setError(null);
        } else {
          console.error('No API key in response');
          setError('Google Maps API key not available');
        }
        
        setIsLoading(false);
      } catch (err) {
        if (!isMounted) return;
        console.error('Error calling get-google-maps-key function:', err);
        setError('Failed to load Google Maps configuration');
        setIsLoading(false);
      }
    };

    fetchApiKey();

    return () => {
      isMounted = false;
    };
  }, []);

  return { apiKey, isLoading, error };
};


import { useToast } from '@/hooks/use-toast';
import { validateLocationData } from '@/utils/locationValidation';
import { useLocationFormState } from './useLocationFormState';
import { useLocationGeocoding } from './useLocationGeocoding';
import { useLocationSubmission } from './useLocationSubmission';

export const useBusinessLocationForm = () => {
  const { toast } = useToast();
  const { locationData, handleInputChange, resetForm } = useLocationFormState();
  const { geocodeLocationData } = useLocationGeocoding();
  const { isSubmitting, submitLocation } = useLocationSubmission();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const validation = validateLocationData(locationData);
    if (!validation.isValid) {
      validation.errors.forEach(error => {
        const [title, description] = error.split(' - ');
        toast({
          title,
          description,
          variant: "destructive"
        });
      });
      return false;
    }

    // Geocode the address
    const coordinates = await geocodeLocationData(locationData);

    // Submit the location
    const success = await submitLocation(locationData, coordinates);
    
    if (success) {
      resetForm();
    }
    return success;
  };

  return {
    locationData,
    isSubmitting,
    handleInputChange,
    handleSubmit
  };
};

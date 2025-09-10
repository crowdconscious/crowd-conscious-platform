
import React from 'react';
import { MapPin } from 'lucide-react';
import BusinessLocationForm from './forms/BusinessLocationForm';
import { useBusinessLocationForm } from '@/hooks/useBusinessLocationForm';

interface AddBusinessLocationProps {
  onClose?: () => void;
}

const AddBusinessLocation: React.FC<AddBusinessLocationProps> = ({ onClose }) => {
  const { locationData, isSubmitting, handleInputChange, handleSubmit } = useBusinessLocationForm();

  const handleFormSubmit = async (e: React.FormEvent) => {
    try {
      const success = await handleSubmit(e);
      // Close modal only on successful submission
      if (success && onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error submitting business location:', error);
      // Don't close modal on error so user can retry
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
      <div className="flex items-center mb-6">
        <MapPin className="w-6 h-6 text-green-600 mr-3" />
        <h3 className="text-xl font-bold text-gray-800">Add Your Business Location</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        )}
      </div>

      <BusinessLocationForm
        locationData={locationData}
        isSubmitting={isSubmitting}
        onInputChange={handleInputChange}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};

export default AddBusinessLocation;

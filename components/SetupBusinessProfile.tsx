
import React from 'react';
import { Building, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BusinessProfileForm from './forms/BusinessProfileForm';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessManagement } from '@/hooks/useBusinessManagement';

interface SetupBusinessProfileProps {
  onComplete?: () => void;
  onClose?: () => void;
}

const SetupBusinessProfile: React.FC<SetupBusinessProfileProps> = ({ onComplete, onClose }) => {
  const { businessData, isSubmitting, handleInputChange, saveBusinessProfile } = useBusinessProfile();
  const { refreshStatus } = useBusinessManagement();

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await saveBusinessProfile();
    if (success) {
      // Refresh business status to update the UI
      refreshStatus();
      if (onComplete) {
        onComplete();
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 relative">
      {/* Close Button */}
      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 h-8 w-8 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      <div className="flex items-center mb-6">
        <Building className="w-6 h-6 text-green-600 mr-3" />
        <h3 className="text-xl font-bold text-gray-800">Setup Your Business Profile</h3>
      </div>

      <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-sm text-green-800">
          <strong>✨ Pro Benefits:</strong> As a Pro user, your business profile will be automatically approved 
          and you can immediately apply for certifications. Add location details to appear on the map instantly!
        </p>
      </div>

      <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>🚀 Quick Start:</strong> Complete your business profile to start applying for certifications right away. 
          You can add your physical location later when you're ready to be found on the map.
        </p>
      </div>

      <BusinessProfileForm
        businessData={businessData}
        isSubmitting={isSubmitting}
        onInputChange={handleInputChange}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};

export default SetupBusinessProfile;

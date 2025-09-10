
import React from 'react';

interface AddressStatusDisplayProps {
  isLoading: boolean;
  hasError: boolean;
  error?: string | null;
  isGoogleMapsLoaded: boolean;
}

const AddressStatusDisplay: React.FC<AddressStatusDisplayProps> = ({
  isLoading,
  hasError,
  error,
  isGoogleMapsLoaded
}) => {
  if (isLoading) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-700">
          <strong>⏳ Loading address suggestions...</strong> Please wait while we initialize the address search feature.
        </p>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
        <p className="text-sm text-orange-700">
          <strong>⚠️ Address suggestions unavailable:</strong> {error}
          <br />You can still enter your address manually in the fields below.
        </p>
      </div>
    );
  }

  return null;
};

export default AddressStatusDisplay;

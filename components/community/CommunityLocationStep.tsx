import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import LocationAutocomplete from '@/components/shared/map/LocationAutocomplete';
import { MapPinIcon } from '@heroicons/react/24/outline';
import { CommunityFormData } from './CreateCommunityWizard';

interface CommunityLocationStepProps {
  formData: CommunityFormData;
  onInputChange: (field: keyof CommunityFormData, value: any) => void;
}

interface LocationData {
  address: string;
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

const CommunityLocationStep: React.FC<CommunityLocationStepProps> = ({
  formData,
  onInputChange,
}) => {
  const handleLocationSelect = (location: LocationData) => {
    console.log('📍 Location selected:', location);
    
    // Update form data with the selected location
    onInputChange('locationAddress', location.address);
    onInputChange('locationLatitude', location.latitude);
    onInputChange('locationLongitude', location.longitude);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="bg-green-100 p-2 rounded-lg">
            <MapPinIcon className="h-6 w-6 text-green-600" />
          </div>
          Community Location
        </CardTitle>
        <p className="text-gray-600">
          Set your community's location to help members and brands find you on the map.
          This helps connect you with local initiatives and funding opportunities.
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <LocationAutocomplete
          onLocationSelect={handleLocationSelect}
          placeholder="Enter your community's address or neighborhood..."
          label="Community Location"
          required={true}
          defaultValue={formData.locationAddress}
          className="w-full"
        />

        {/* Display selected location info */}
        {formData.locationLatitude && formData.locationLongitude && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <MapPinIcon className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900">Location Selected</h4>
                <p className="text-sm text-green-700 mt-1">
                  {formData.locationAddress}
                </p>
                <p className="text-xs text-green-600 mt-2">
                  Coordinates: {formData.locationLatitude.toFixed(6)}, {formData.locationLongitude.toFixed(6)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 p-1 rounded">
              <MapPinIcon className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-blue-900">Why is location important?</h4>
              <ul className="text-sm text-blue-700 mt-2 space-y-1">
                <li>• Helps brands find local communities to support</li>
                <li>• Enables location-based funding opportunities</li>
                <li>• Shows your community on our impact map</li>
                <li>• Connects you with nearby communities for collaboration</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunityLocationStep;

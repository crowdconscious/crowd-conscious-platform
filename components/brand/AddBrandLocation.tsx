import React from 'react';
import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AddBrandLocationProps {
  onClose?: () => void;
}

const AddBrandLocation: React.FC<AddBrandLocationProps> = ({ onClose }) => {
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-2 text-xl font-semibold">
        <MapPin className="h-5 w-5" />
        Add Brand Location
      </div>
      
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">
          Brand registration is currently under development.
        </p>
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
      </div>
    </div>
  );
};

export default AddBrandLocation;
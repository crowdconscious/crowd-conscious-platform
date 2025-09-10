
import React from 'react';
import { MapPin } from 'lucide-react';

const EmptyBusinessState: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 text-center">
      <MapPin className="w-12 h-12 text-green-500 mx-auto mb-3" />
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Select a Location</h3>
      <p className="text-gray-600 text-sm">
        Use the filters above or click on any conscious location marker to view details about the business and their sustainability commitments.
      </p>
    </div>
  );
};

export default EmptyBusinessState;

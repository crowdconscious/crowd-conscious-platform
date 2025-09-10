
import React from 'react';
import { Building, X } from 'lucide-react';

interface LogoPreviewProps {
  logoUrl?: string;
  onRemove: () => void;
  isUploading: boolean;
}

const LogoPreview: React.FC<LogoPreviewProps> = ({ logoUrl, onRemove, isUploading }) => {
  return (
    <div className="relative">
      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden border-2 border-gray-300">
        {logoUrl ? (
          <img 
            src={logoUrl} 
            alt="Business Logo" 
            className="w-full h-full object-cover"
          />
        ) : (
          <Building size={32} className="text-gray-400" />
        )}
      </div>
      
      {logoUrl && (
        <button
          onClick={onRemove}
          disabled={isUploading}
          className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export default LogoPreview;

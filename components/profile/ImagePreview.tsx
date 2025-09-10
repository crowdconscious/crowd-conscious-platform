
import React from 'react';
import { Camera, X } from 'lucide-react';

interface ImagePreviewProps {
  imageUrl?: string;
  onRemove: () => void;
  isUploading: boolean;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({
  imageUrl,
  onRemove,
  isUploading
}) => {
  return (
    <div className="relative">
      <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-600">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        ) : (
          <Camera size={32} className="text-gray-400" />
        )}
      </div>
      
      {imageUrl && (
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

export default ImagePreview;

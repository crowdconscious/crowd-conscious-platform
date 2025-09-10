
import React from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UploadButtonProps {
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
}

const UploadButton: React.FC<UploadButtonProps> = ({
  onFileSelect,
  isUploading
}) => {
  return (
    <div className="space-y-2">
      <div>
        <label htmlFor="profile-image" className="cursor-pointer">
          <input
            id="profile-image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={onFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            className="bg-gray-700 border-gray-600 text-gray-300 hover:text-white hover:border-green-500"
            asChild
          >
            <span className="flex items-center space-x-2">
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Upload Image</span>
                </>
              )}
            </span>
          </Button>
        </label>
      </div>
      <p className="text-xs text-gray-400">
        Max 5MB • JPEG, PNG, WebP, GIF
      </p>
    </div>
  );
};

export default UploadButton;

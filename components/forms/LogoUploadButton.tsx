
import React from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LogoUploadButtonProps {
  onFileSelect: (file: File) => void;
  isUploading: boolean;
}

const LogoUploadButton: React.FC<LogoUploadButtonProps> = ({ onFileSelect, isUploading }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="space-y-2">
      <div>
        <label htmlFor="business-logo" className="cursor-pointer">
          <input
            id="business-logo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            className="border-gray-300 focus:border-green-500"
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
                  <span>Upload Logo</span>
                </>
              )}
            </span>
          </Button>
        </label>
      </div>
      <p className="text-xs text-gray-500">
        Max 5MB • JPEG, PNG, WebP, SVG
      </p>
    </div>
  );
};

export default LogoUploadButton;

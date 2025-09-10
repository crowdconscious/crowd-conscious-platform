
import React from 'react';
import { useLogoUpload } from '@/hooks/useLogoUpload';
import LogoPreview from './LogoPreview';
import LogoUploadButton from './LogoUploadButton';

interface BusinessLogoUploadProps {
  currentLogoUrl?: string;
  onLogoUpdate: (logoUrl: string) => void;
}

const BusinessLogoUpload: React.FC<BusinessLogoUploadProps> = ({
  currentLogoUrl,
  onLogoUpdate
}) => {
  const { isUploading, displayLogoUrl, uploadFile, removeLogo } = useLogoUpload(
    currentLogoUrl,
    onLogoUpdate
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <LogoPreview 
          logoUrl={displayLogoUrl}
          onRemove={removeLogo}
          isUploading={isUploading}
        />
        <LogoUploadButton 
          onFileSelect={uploadFile}
          isUploading={isUploading}
        />
      </div>
    </div>
  );
};

export default BusinessLogoUpload;

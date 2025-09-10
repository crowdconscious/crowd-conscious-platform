
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Download, FileText, Share } from 'lucide-react';
import SocialShareButton from '../SocialShareButton';
import { createCertificateShareContent } from '@/utils/shareContent';

interface CertificateManagementProps {
    applicationId: string;
    certificateUrl: string | null;
    uploading: boolean;
    handleCertificateUpload: (applicationId: string, file: File) => void;
    application?: any; // For sharing purposes
}

const CertificateManagement: React.FC<CertificateManagementProps> = ({
    applicationId,
    certificateUrl,
    uploading,
    handleCertificateUpload,
    application,
}) => {
    const [showShareOptions, setShowShareOptions] = useState(false);

    return (
        <div className="border-t border-gray-700 pt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">Digital Certificate</h4>
            {certificateUrl ? (
                <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-green-500" />
                        <span className="text-green-400 text-sm">Certificate uploaded</span>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(certificateUrl, '_blank')}
                            className="ml-2"
                        >
                            <Download className="w-3 h-3 mr-1" />
                            View
                        </Button>
                    </div>
                    
                    {application && (
                        <div className="flex items-center space-x-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setShowShareOptions(!showShareOptions)}
                                className="bg-blue-600 hover:bg-blue-700 border-blue-600"
                            >
                                <Share className="w-3 h-3 mr-1" />
                                Share Certificate
                            </Button>
                        </div>
                    )}
                    
                    {showShareOptions && application && (
                        <div className="mt-2 p-3 bg-gray-800 rounded border border-gray-600">
                            <p className="text-xs text-gray-400 mb-2">
                                Help promote the platform by sharing this achievement:
                            </p>
                            <SocialShareButton
                                content={createCertificateShareContent(application)}
                                variant="outline"
                                size="sm"
                            />
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center space-x-2">
                    <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                handleCertificateUpload(applicationId, file);
                            }
                        }}
                        className="hidden"
                        id={`certificate-upload-${applicationId}`}
                    />
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => document.getElementById(`certificate-upload-${applicationId}`)?.click()}
                        disabled={uploading}
                        className="bg-blue-600 hover:bg-blue-700 border-blue-600"
                    >
                        {uploading ? (
                            <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin mr-1" />
                        ) : (
                            <Upload className="w-3 h-3 mr-1" />
                        )}
                        Upload Certificate
                    </Button>
                    <span className="text-xs text-gray-500">PDF, PNG, JPG accepted</span>
                </div>
            )}
        </div>
    );
};

export default CertificateManagement;

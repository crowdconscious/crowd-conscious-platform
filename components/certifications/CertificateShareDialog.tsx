
import React from 'react';
import { Trophy, Share } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import SocialShareButton from '../SocialShareButton';
import { createCertificateShareContent } from '@/utils/shareContent';
import { CertificationApplication } from '@/types/certificationApplication';

interface CertificateShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  certification: CertificationApplication;
}

const CertificateShareDialog: React.FC<CertificateShareDialogProps> = ({
  isOpen,
  onClose,
  certification
}) => {
  const shareContent = createCertificateShareContent(certification);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-green-600" />
            Share Your Achievement
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
            <CardHeader className="text-center pb-3">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Trophy size={32} className="text-white" />
              </div>
              <CardTitle className="text-lg text-gray-800">
                Certification Earned! 🎉
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <h3 className="font-semibold text-green-700 mb-2">
                {certification.certifications?.name}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {certification.business_locations?.name || 'Your Business'}
              </p>
              <p className="text-xs text-gray-500">
                Share this achievement and inspire others to join the sustainability movement!
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <SocialShareButton
              content={shareContent}
              variant="default"
              size="sm"
            />
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CertificateShareDialog;

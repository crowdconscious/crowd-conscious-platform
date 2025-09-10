import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle, XCircle, AlertCircle, Download, FileText, User, Building, Share } from 'lucide-react';
import { useCertificationApplications } from '@/hooks/useCertificationApplications';
import { formatDistanceToNow } from 'date-fns';
import CertificationChallengesList from './CertificationChallengesList';
import CertificateShareDialog from './CertificateShareDialog';
import { CertificationApplication } from '@/types/certificationApplication';

const CertificationApplicationsList: React.FC = () => {
  const { userApplications, isLoading } = useCertificationApplications();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedCertification, setSelectedCertification] = useState<CertificationApplication | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleDownloadCertificate = (certificateUrl: string, certificationName: string) => {
    const link = document.createElement('a');
    link.href = certificateUrl;
    link.download = `${certificationName}_Certificate`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareCertificate = (certification: CertificationApplication) => {
    setSelectedCertification(certification);
    setShareDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center">
            <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (userApplications.length === 0) {
    return (
      <>
        <CertificationChallengesList />
        <Card>
          <CardHeader>
            <CardTitle>Your Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">No certification applications yet.</p>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <CertificationChallengesList />
      <Card>
        <CardHeader>
          <CardTitle>Your Certification Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userApplications.map((application) => (
              <div key={application.id} className="p-4 border rounded-lg hover:bg-gray-50 dark:bg-gray-800">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-gray-800">
                      {application.certifications?.name}
                    </h4>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      {application.profile_based ? (
                        <>
                          <User className="w-3 h-3" />
                          <span>Business Profile</span>
                        </>
                      ) : (
                        <>
                          <Building className="w-3 h-3" />
                          <span>Location: {application.business_locations?.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(application.status)}
                    <Badge className={getStatusColor(application.status)}>
                      {application.status}
                    </Badge>
                  </div>
                </div>
                
                {application.application_message && (
                  <p className="text-sm text-gray-700 mb-2">
                    "{application.application_message}"
                  </p>
                )}
                
                {application.admin_notes && application.status !== 'pending' && (
                  <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                    <strong>Admin Notes:</strong> {application.admin_notes}
                  </div>
                )}

                {/* Certificate Download and Share Section */}
                {application.status === 'approved' && application.certificate_url && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Digital Certificate Available
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleShareCertificate(application)}
                          className="border-green-500 text-green-700 hover:bg-green-50"
                        >
                          <Share className="w-3 h-3 mr-1" />
                          Share
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDownloadCertificate(
                            application.certificate_url!, 
                            application.certifications?.name || 'Certification'
                          )}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center text-xs text-gray-500 mt-2">
                  <Clock className="w-3 h-3 mr-1" />
                  Applied {formatDistanceToNow(new Date(application.applied_at), { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Share Dialog */}
      {selectedCertification && (
        <CertificateShareDialog
          isOpen={shareDialogOpen}
          onClose={() => {
            setShareDialogOpen(false);
            setSelectedCertification(null);
          }}
          certification={selectedCertification}
        />
      )}
    </>
  );
};

export default CertificationApplicationsList;


import React from 'react';
import { BusinessLocation } from '@/types/business';

interface BusinessCertificationsProps {
  certifications: BusinessLocation['business_certifications'];
}

const BusinessCertifications: React.FC<BusinessCertificationsProps> = ({ certifications }) => {
  if (!certifications || certifications.length === 0) return null;

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-gray-800">Certifications</h4>
      <div className="flex flex-wrap gap-2">
        {certifications.map((cert, index) => (
          <span key={index} className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2 py-1 rounded-full">
            {cert.certifications?.name || 'Unknown Certification'}
          </span>
        ))}
      </div>
    </div>
  );
};

export default BusinessCertifications;

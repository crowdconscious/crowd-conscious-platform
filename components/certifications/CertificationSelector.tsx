
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Database } from '@/integrations/supabase/types';

type Certification = Database['public']['Tables']['certifications']['Row'];

interface CertificationSelectorProps {
  availableCertifications: Certification[];
  selectedCertification: string;
  onValueChange: (value: string) => void;
  selectedBusiness: string;
  isAlreadyApplied: (businessId: string, certificationId: string) => boolean;
}

const CertificationSelector: React.FC<CertificationSelectorProps> = ({
  availableCertifications,
  selectedCertification,
  onValueChange,
  selectedBusiness,
  isAlreadyApplied,
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">Select Certification</label>
      <Select value={selectedCertification} onValueChange={onValueChange} disabled={!selectedBusiness}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a certification..." />
        </SelectTrigger>
        <SelectContent>
          {availableCertifications.map((cert) => (
            <SelectItem 
              key={cert.id} 
              value={cert.id}
              disabled={isAlreadyApplied(selectedBusiness, cert.id)}
            >
              <div className="flex items-center justify-between w-full">
                <span>{cert.name}</span>
                {isAlreadyApplied(selectedBusiness, cert.id) && (
                  <Badge variant="secondary" className="ml-2">Applied</Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CertificationSelector;

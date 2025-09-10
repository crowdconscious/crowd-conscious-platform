
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building, User } from 'lucide-react';
import { BrandLocation } from '@/hooks/useCertificationApplications';

interface BrandSelectorProps {
  userBrandes: BrandLocation[];
  selectedBrand: string;
  onValueChange: (value: string) => void;
}

const BrandSelector: React.FC<BrandSelectorProps> = ({
  userBrandes,
  selectedBrand,
  onValueChange,
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">Select Brand/Profile</label>
      <Select value={selectedBrand} onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a brand or your profile..." />
        </SelectTrigger>
        <SelectContent>
          {userBrandes.map((brand) => (
            <SelectItem key={brand.id} value={brand.id}>
              <div className="flex items-center space-x-2">
                {brand.id.startsWith('profile-') ? (
                  <User className="w-4 h-4 text-blue-500" />
                ) : (
                  <Building className="w-4 h-4 text-green-500" />
                )}
                <span>{brand.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {userBrandes.length === 0 && (
        <p className="text-sm text-gray-500">
          Complete your brand profile to apply for certifications.
        </p>
      )}
    </div>
  );
};

export default BrandSelector;

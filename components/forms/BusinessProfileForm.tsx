
import React from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BusinessProfileData } from '@/hooks/useBusinessProfile';
import BusinessLogoUpload from './BusinessLogoUpload';

interface BusinessProfileFormProps {
  businessData: BusinessProfileData;
  isSubmitting: boolean;
  onInputChange: (field: keyof BusinessProfileData, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BusinessProfileForm: React.FC<BusinessProfileFormProps> = ({
  businessData,
  isSubmitting,
  onInputChange,
  onSubmit
}) => {
  const businessTypes = [
    'Restaurant', 'Retail Store', 'Service Provider', 'Manufacturing', 
    'Technology', 'Healthcare', 'Education', 'Non-Profit', 'Other'
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-gray-700">Business Logo</Label>
        <BusinessLogoUpload
          currentLogoUrl={businessData.logoUrl}
          onLogoUpdate={(logoUrl) => onInputChange('logoUrl', logoUrl)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="businessName" className="text-gray-700">Business Name *</Label>
          <Input
            id="businessName"
            value={businessData.businessName}
            onChange={(e) => onInputChange('businessName', e.target.value)}
            placeholder="Enter business name"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-700">Business Email *</Label>
          <Input
            id="email"
            type="email"
            value={businessData.email}
            onChange={(e) => onInputChange('email', e.target.value)}
            placeholder="business@example.com"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="businessType" className="text-gray-700">Business Type</Label>
          <Select value={businessData.businessType} onValueChange={(value) => onInputChange('businessType', value)}>
            <SelectTrigger className="border-gray-300 focus:border-green-500">
              <SelectValue placeholder="Select business type" />
            </SelectTrigger>
            <SelectContent>
              {businessTypes.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-gray-700">Phone Number</Label>
          <Input
            id="phone"
            value={businessData.phone}
            onChange={(e) => onInputChange('phone', e.target.value)}
            placeholder="+1 (555) 123-4567"
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="website" className="text-gray-700">Website</Label>
        <Input
          id="website"
          value={businessData.website}
          onChange={(e) => onInputChange('website', e.target.value)}
          placeholder="https://www.yourbusiness.com"
          className="border-gray-300 focus:border-green-500 text-black"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessDescription" className="text-gray-700">Business Description</Label>
        <Textarea
          id="businessDescription"
          value={businessData.businessDescription}
          onChange={(e) => onInputChange('businessDescription', e.target.value)}
          placeholder="Describe your business and sustainability practices..."
          rows={3}
          className="border-gray-300 focus:border-green-500 text-black"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-700">
          <strong>💡 Quick Setup:</strong> Complete your business profile to start applying for certifications immediately. Adding a physical location is optional and can be done later.
        </p>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
      >
        {isSubmitting ? (
          <div className="flex items-center space-x-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Saving Profile...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save Business Profile</span>
          </div>
        )}
      </Button>
    </form>
  );
};

export default BusinessProfileForm;

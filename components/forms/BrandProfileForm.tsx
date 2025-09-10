
import React from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BrandProfileData } from '@/hooks/useBrandProfile';
import BrandLogoUpload from './BrandLogoUpload';

interface BrandProfileFormProps {
  brandData: BrandProfileData;
  isSubmitting: boolean;
  onInputChange: (field: keyof BrandProfileData, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BrandProfileForm: React.FC<BrandProfileFormProps> = ({
  brandData,
  isSubmitting,
  onInputChange,
  onSubmit
}) => {
  const brandTypes = [
    'Restaurant', 'Retail Store', 'Service Provider', 'Manufacturing', 
    'Technology', 'Healthcare', 'Education', 'Non-Profit', 'Other'
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-gray-700">Brand Logo</Label>
        <BrandLogoUpload
          currentLogoUrl={brandData.logoUrl}
          onLogoUpdate={(logoUrl) => onInputChange('logoUrl', logoUrl)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="brandName" className="text-gray-700">Brand Name *</Label>
          <Input
            id="brandName"
            value={brandData.brandName}
            onChange={(e) => onInputChange('brandName', e.target.value)}
            placeholder="Enter brand name"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-700">Brand Email *</Label>
          <Input
            id="email"
            type="email"
            value={brandData.email}
            onChange={(e) => onInputChange('email', e.target.value)}
            placeholder="brand@example.com"
            required
            className="border-gray-300 focus:border-green-500 text-black"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="brandType" className="text-gray-700">Brand Type</Label>
          <Select value={brandData.brandType} onValueChange={(value) => onInputChange('brandType', value)}>
            <SelectTrigger className="border-gray-300 focus:border-green-500">
              <SelectValue placeholder="Select brand type" />
            </SelectTrigger>
            <SelectContent>
              {brandTypes.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-gray-700">Phone Number</Label>
          <Input
            id="phone"
            value={brandData.phone}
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
          value={brandData.website}
          onChange={(e) => onInputChange('website', e.target.value)}
          placeholder="https://www.yourbrand.com"
          className="border-gray-300 focus:border-green-500 text-black"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="brandDescription" className="text-gray-700">Brand Description</Label>
        <Textarea
          id="brandDescription"
          value={brandData.brandDescription}
          onChange={(e) => onInputChange('brandDescription', e.target.value)}
          placeholder="Describe your brand and sustainability practices..."
          rows={3}
          className="border-gray-300 focus:border-green-500 text-black"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-700">
          <strong>💡 Quick Setup:</strong> Complete your brand profile to start applying for certifications immediately. Adding a physical location is optional and can be done later.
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
            <span>Save Brand Profile</span>
          </div>
        )}
      </Button>
    </form>
  );
};

export default BrandProfileForm;

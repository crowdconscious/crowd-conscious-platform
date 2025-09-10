
import React from 'react';
import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface BusinessInfoStepProps {
  formData: {
    businessName: string;
    businessType: string;
    businessDescription: string;
  };
  errors: Record<string, string>;
  isLoading: boolean;
  businessTypes: string[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BusinessInfoStep: React.FC<BusinessInfoStepProps> = ({
  formData,
  errors,
  isLoading,
  businessTypes,
  onInputChange,
  onBack,
  onSubmit
}) => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white text-center mb-6">Business Information</h2>
      
      <div className="bg-teal-900/50 border border-teal-600 rounded-lg p-4 mb-6">
        <div className="flex items-center space-x-2 mb-2">
          <Crown className="w-5 h-5 text-teal-400" />
          <span className="font-medium text-teal-300">Pro Trial Access</span>
        </div>
        <p className="text-teal-200 text-sm">Complete your registration to start your Pro trial. Full access to all features!</p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="businessName" className="text-gray-300">Business/Project Name *</Label>
        <Input
          id="businessName"
          name="businessName"
          type="text"
          value={formData.businessName}
          onChange={onInputChange}
          placeholder="Enter your business or project name"
          className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.businessName ? 'border-red-500' : ''}`}
        />
        {errors.businessName && <p className="text-red-400 text-sm">{errors.businessName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessType" className="text-gray-300">Business Type *</Label>
        <select
          id="businessType"
          name="businessType"
          value={formData.businessType}
          onChange={onInputChange}
          className={`w-full h-12 px-3 py-2 border rounded-md bg-gray-800 border-gray-700 text-white ${errors.businessType ? 'border-red-500' : ''}`}
        >
          <option value="">Select your business type</option>
          {businessTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        {errors.businessType && <p className="text-red-400 text-sm">{errors.businessType}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessDescription" className="text-gray-300">Business Description *</Label>
        <Textarea
          id="businessDescription"
          name="businessDescription"
          value={formData.businessDescription}
          onChange={onInputChange}
          placeholder="Briefly describe your business or services"
          className={`min-h-[80px] bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.businessDescription ? 'border-red-500' : ''}`}
        />
        {errors.businessDescription && <p className="text-red-400 text-sm">{errors.businessDescription}</p>}
      </div>

      <div className="flex space-x-4">
        <Button
          type="button"
          onClick={onBack}
          variant="outline"
          className="flex-1 h-12 bg-transparent border-gray-600 text-gray-300 hover:text-white hover:border-teal-400"
        >
          Back
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          onClick={onSubmit}
          className="flex-1 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-medium rounded-lg transition-all duration-200"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Creating account...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Crown size={20} />
              <span>Start Pro Trial</span>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
};

export default BusinessInfoStep;

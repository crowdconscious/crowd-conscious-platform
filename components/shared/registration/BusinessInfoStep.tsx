
import React from 'react';
import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface BrandInfoStepProps {
  formData: {
    brandName: string;
    brandType: string;
    brandDescription: string;
  };
  errors: Record<string, string>;
  isLoading: boolean;
  brandTypes: string[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BrandInfoStep: React.FC<BrandInfoStepProps> = ({
  formData,
  errors,
  isLoading,
  brandTypes,
  onInputChange,
  onBack,
  onSubmit
}) => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white text-center mb-6">Brand Information</h2>
      
      <div className="bg-teal-900/50 border border-teal-600 rounded-lg p-4 mb-6">
        <div className="flex items-center space-x-2 mb-2">
          <Crown className="w-5 h-5 text-teal-400" />
          <span className="font-medium text-teal-300">Pro Trial Access</span>
        </div>
        <p className="text-teal-200 text-sm">Complete your registration to start your Pro trial. Full access to all features!</p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="brandName" className="text-gray-300">Brand/Project Name *</Label>
        <Input
          id="brandName"
          name="brandName"
          type="text"
          value={formData.brandName}
          onChange={onInputChange}
          placeholder="Enter your brand or project name"
          className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.brandName ? 'border-red-500' : ''}`}
        />
        {errors.brandName && <p className="text-red-400 text-sm">{errors.brandName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="brandType" className="text-gray-300">Brand Type *</Label>
        <select
          id="brandType"
          name="brandType"
          value={formData.brandType}
          onChange={onInputChange}
          className={`w-full h-12 px-3 py-2 border rounded-md bg-gray-800 border-gray-700 text-white ${errors.brandType ? 'border-red-500' : ''}`}
        >
          <option value="">Select your brand type</option>
          {brandTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        {errors.brandType && <p className="text-red-400 text-sm">{errors.brandType}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="brandDescription" className="text-gray-300">Brand Description *</Label>
        <Textarea
          id="brandDescription"
          name="brandDescription"
          value={formData.brandDescription}
          onChange={onInputChange}
          placeholder="Briefly describe your brand or services"
          className={`min-h-[80px] bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.brandDescription ? 'border-red-500' : ''}`}
        />
        {errors.brandDescription && <p className="text-red-400 text-sm">{errors.brandDescription}</p>}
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

export default BrandInfoStep;

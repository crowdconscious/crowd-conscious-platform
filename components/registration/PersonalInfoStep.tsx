
import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';

interface PersonalInfoStepProps {
  formData: {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
  };
  errors: Record<string, string>;
  showPassword: boolean;
  showConfirmPassword: boolean;
  passwordStrength: number;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  onNext: () => void;
}

const PersonalInfoStep: React.FC<PersonalInfoStepProps> = ({
  formData,
  errors,
  showPassword,
  showConfirmPassword,
  passwordStrength,
  onInputChange,
  onTogglePassword,
  onToggleConfirmPassword,
  onNext
}) => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white text-center mb-6">Personal Information</h2>
      
      <div className="space-y-2">
        <Label htmlFor="fullName" className="text-gray-300">Full Name *</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={onInputChange}
          placeholder="Enter your full name"
          className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.fullName ? 'border-red-500' : ''}`}
        />
        {errors.fullName && <p className="text-red-400 text-sm">{errors.fullName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-gray-300">Email Address *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={onInputChange}
          placeholder="Enter your email"
          className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.email ? 'border-red-500' : ''}`}
        />
        {errors.email && <p className="text-red-400 text-sm">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phoneNumber" className="text-gray-300">Phone Number *</Label>
        <Input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          value={formData.phoneNumber}
          onChange={onInputChange}
          placeholder="Enter your phone number"
          className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 ${errors.phoneNumber ? 'border-red-500' : ''}`}
        />
        {errors.phoneNumber && <p className="text-red-400 text-sm">{errors.phoneNumber}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-gray-300">Password *</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={onInputChange}
            placeholder="Create a password"
            className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 pr-10 ${errors.password ? 'border-red-500' : ''}`}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <PasswordStrengthIndicator password={formData.password} passwordStrength={passwordStrength} />
        {errors.password && <p className="text-red-400 text-sm">{errors.password}</p>}
        <p className="text-xs text-gray-400">
          Password must be at least 8 characters with uppercase, lowercase, number, and special character
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-gray-300">Confirm Password *</Label>
        <div className="relative">
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={onInputChange}
            placeholder="Confirm your password"
            className={`h-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
          />
          <button
            type="button"
            onClick={onToggleConfirmPassword}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.confirmPassword && <p className="text-red-400 text-sm">{errors.confirmPassword}</p>}
      </div>

      <Button
        type="button"
        onClick={onNext}
        className="w-full h-12 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-medium rounded-lg transition-all duration-200"
      >
        Next: Business Information
      </Button>
    </div>
  );
};

export default PersonalInfoStep;

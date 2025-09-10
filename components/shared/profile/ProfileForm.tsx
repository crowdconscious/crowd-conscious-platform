import React from 'react';
import { User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ProfileImageUpload from './ProfileImageUpload';
import { ProfileData } from '@/hooks/useProfile';

interface ProfileFormProps {
  profileData: ProfileData;
  onInputChange: (field: keyof ProfileData, value: string | string[]) => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ profileData, onInputChange }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-200 flex items-center">
        <User size={20} className="mr-2" />
        Basic Information
      </h3>
      
      <ProfileImageUpload
        currentImageUrl={profileData.avatar_url}
        onImageUpdate={(imageUrl) => onInputChange('avatar_url', imageUrl)}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-gray-300">Full Name</Label>
          <Input
            id="fullName"
            value={profileData.full_name}
            onChange={(e) => onInputChange('full_name', e.target.value)}
            placeholder="Enter your full name"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-300">Email</Label>
          <Input
            id="email"
            type="email"
            value={profileData.email}
            onChange={(e) => onInputChange('email', e.target.value)}
            placeholder="Enter your email"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-gray-300">Phone Number</Label>
          <Input
            id="phone"
            value={profileData.phone_number}
            onChange={(e) => onInputChange('phone_number', e.target.value)}
            placeholder="Enter your phone number"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="userType" className="text-gray-300">Account Type</Label>
          <Select
            value={profileData.user_type}
            onValueChange={(value: 'free' | 'pro') => onInputChange('user_type', value)}
          >
            <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-700 border-gray-600">
              <SelectItem value="free" className="text-white hover:bg-gray-600">Free Account</SelectItem>
              <SelectItem value="pro" className="text-white hover:bg-gray-600">Pro Account</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default ProfileForm;

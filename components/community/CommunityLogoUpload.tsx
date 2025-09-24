'use client'

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { CameraIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CommunityLogoUploadProps {
  currentLogoUrl?: string;
  onLogoChange: (logoUrl: string | null) => void;
  communityId?: string; // If provided, saves directly to database
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const CommunityLogoUpload: React.FC<CommunityLogoUploadProps> = ({
  currentLogoUrl,
  onLogoChange,
  communityId,
  disabled = false,
  size = 'md',
  className = ''
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [logoUrl, setLogoUrl] = useState(currentLogoUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPEG, PNG, WebP, or SVG)');
      return;
    }

    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo file must be smaller than 2MB');
      return;
    }

    uploadLogo(file);
  };

  const uploadLogo = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = communityId 
        ? `${communityId}/logo-${Date.now()}.${fileExt}`
        : `temp-logo-${Date.now()}.${fileExt}`;

      console.log('📤 Uploading logo:', fileName);

      // Upload to community-logos bucket
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('community-logos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('community-logos')
        .getPublicUrl(fileName);

      console.log('✅ Logo uploaded successfully:', publicUrl);

      // If community ID provided, update database
      if (communityId) {
        const { error: updateError } = await (supabase as any).rpc('update_community_logo', {
          community_id: communityId,
          logo_url: publicUrl
        });

        if (updateError) {
          console.warn('⚠️ Could not update community logo in database:', updateError);
          // Don't fail the upload for this
        } else {
          console.log('✅ Community logo updated in database');
        }
      }

      setLogoUrl(publicUrl);
      onLogoChange(publicUrl);
      toast.success('Logo uploaded successfully!');

    } catch (error: any) {
      console.error('❌ Logo upload error:', error);
      toast.error(`Failed to upload logo: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const removeLogo = async () => {
    if (!logoUrl) return;

    try {
      // If this is a logo from our bucket, try to delete it
      if (logoUrl.includes('community-logos')) {
        const urlParts = logoUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];
        const folderName = urlParts[urlParts.length - 2];
        const fullPath = `${folderName}/${fileName}`;

        const { error: deleteError } = await supabase.storage
          .from('community-logos')
          .remove([fullPath]);

        if (deleteError) {
          console.warn('⚠️ Could not delete logo file:', deleteError);
        }
      }

      // Update database if community ID provided
      if (communityId) {
        const { error: updateError } = await (supabase as any).rpc('update_community_logo', {
          community_id: communityId,
          logo_url: null
        });

        if (updateError) {
          console.warn('⚠️ Could not remove logo from database:', updateError);
        }
      }

      setLogoUrl(null);
      onLogoChange(null);
      toast.success('Logo removed successfully');

    } catch (error: any) {
      console.error('❌ Logo removal error:', error);
      toast.error(`Failed to remove logo: ${error.message}`);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <Label className="text-sm font-medium">Community Logo</Label>
      
      <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Logo Preview */}
            <div className={`relative ${sizeClasses[size]} rounded-full overflow-hidden bg-gray-100 flex-shrink-0`}>
              {logoUrl ? (
                <>
                  <img
                    src={logoUrl}
                    alt="Community logo"
                    className="w-full h-full object-cover"
                  />
                  {!disabled && (
                    <button
                      onClick={removeLogo}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      title="Remove logo"
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <CameraIcon className={`w-${iconSizes[size]} h-${iconSizes[size]}`} />
                </div>
              )}
            </div>

            {/* Upload Controls */}
            <div className="flex-1">
              <div className="space-y-2">
                <Button
                  onClick={openFileDialog}
                  disabled={disabled || isUploading}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full mr-2" />
                      Uploading...
                    </>
                  ) : logoUrl ? (
                    'Change Logo'
                  ) : (
                    'Upload Logo'
                  )}
                </Button>

                <p className="text-xs text-gray-500">
                  Max 2MB • JPEG, PNG, WebP, SVG
                </p>
              </div>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled}
          />
        </CardContent>
      </Card>

      {logoUrl && (
        <div className="text-xs text-gray-500">
          <p>✅ Logo uploaded successfully</p>
          {communityId && <p>💾 Saved to community profile</p>}
        </div>
      )}
    </div>
  );
};

export default CommunityLogoUpload;

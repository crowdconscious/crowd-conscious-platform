
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ImagePreview from './ImagePreview';
import UploadButton from './UploadButton';

interface ProfileImageUploadProps {
  currentImageUrl?: string;
  onImageUpdate: (imageUrl: string) => void;
}

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  currentImageUrl,
  onImageUpdate
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a JPEG, PNG, WebP, or GIF image.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5242880) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/profile-image-${Date.now()}.${fileExt}`;

      // Delete existing image if there is one
      if (currentImageUrl) {
        const oldPath = currentImageUrl.split('/').pop();
        if (oldPath) {
          await supabase.storage
            .from('profile-images')
            .remove([`${user.id}/${oldPath}`]);
        }
      }

      // Upload new image
      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(fileName);

      // Update avatar_url in the callback
      onImageUpdate(publicUrl);
      setPreviewUrl(publicUrl);

      toast({
        title: "Image uploaded",
        description: "Your profile image has been updated successfully.",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!user || !currentImageUrl) return;

    setIsUploading(true);

    try {
      // Extract filename from URL
      const oldPath = currentImageUrl.split('/').pop();
      if (oldPath) {
        await supabase.storage
          .from('profile-images')
          .remove([`${user.id}/${oldPath}`]);
      }

      onImageUpdate('');
      setPreviewUrl(null);

      toast({
        title: "Image removed",
        description: "Your profile image has been removed.",
      });
    } catch (error) {
      console.error('Error removing image:', error);
      toast({
        title: "Removal failed",
        description: "Failed to remove image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const displayImageUrl = previewUrl || currentImageUrl;

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <ImagePreview
          imageUrl={displayImageUrl}
          onRemove={handleRemoveImage}
          isUploading={isUploading}
        />
        <UploadButton
          onFileSelect={handleFileSelect}
          isUploading={isUploading}
        />
      </div>
    </div>
  );
};

export default ProfileImageUpload;

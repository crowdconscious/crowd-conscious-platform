
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useLogoUpload = (currentLogoUrl?: string, onLogoUpdate?: (logoUrl: string) => void) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a JPEG, PNG, WebP, or SVG image.",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > 5242880) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const deleteExistingLogo = async (logoUrl: string) => {
    const oldPath = logoUrl.split('/').pop();
    if (oldPath) {
      await supabase.storage
        .from('business-logos')
        .remove([`${user!.id}/${oldPath}`]);
    }
  };

  const uploadFile = async (file: File) => {
    if (!user || !validateFile(file)) return;

    setIsUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/business-logo-${Date.now()}.${fileExt}`;

      if (currentLogoUrl) {
        await deleteExistingLogo(currentLogoUrl);
      }

      const { error: uploadError } = await supabase.storage
        .from('business-logos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('business-logos')
        .getPublicUrl(fileName);

      onLogoUpdate?.(publicUrl);
      setPreviewUrl(publicUrl);

      toast({
        title: "Logo uploaded",
        description: "Your business logo has been updated successfully.",
      });
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload logo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const removeLogo = async () => {
    if (!user || !currentLogoUrl) return;

    setIsUploading(true);

    try {
      await deleteExistingLogo(currentLogoUrl);

      onLogoUpdate?.('');
      setPreviewUrl(null);

      toast({
        title: "Logo removed",
        description: "Your business logo has been removed.",
      });
    } catch (error) {
      console.error('Error removing logo:', error);
      toast({
        title: "Removal failed",
        description: "Failed to remove logo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const displayLogoUrl = previewUrl || currentLogoUrl;

  return {
    isUploading,
    displayLogoUrl,
    uploadFile,
    removeLogo
  };
};

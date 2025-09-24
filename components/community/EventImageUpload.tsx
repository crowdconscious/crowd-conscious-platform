'use client'

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface EventImageUploadProps {
  currentImageUrl?: string;
  onImageChange: (imageUrl: string | null) => void;
  communityId: string;
  eventId?: string; // If provided, saves directly to database
  disabled?: boolean;
  label?: string;
  description?: string;
  className?: string;
}

const EventImageUpload: React.FC<EventImageUploadProps> = ({
  currentImageUrl,
  onImageChange,
  communityId,
  eventId,
  disabled = false,
  label = "Event Image",
  description = "Upload an image for this event or challenge",
  className = ''
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(currentImageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPEG, PNG, WebP, or GIF)');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image file must be smaller than 10MB');
      return;
    }

    uploadImage(file);
  };

  const uploadImage = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = eventId 
        ? `${communityId}/${eventId}-${Date.now()}.${fileExt}`
        : `${communityId}/temp-event-${Date.now()}.${fileExt}`;

      console.log('📤 Uploading event image:', fileName);

      // Upload to community-content bucket
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('community-content')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('community-content')
        .getPublicUrl(fileName);

      console.log('✅ Event image uploaded successfully:', publicUrl);

      setImageUrl(publicUrl);
      onImageChange(publicUrl);
      toast.success('Image uploaded successfully!');

    } catch (error: any) {
      console.error('❌ Event image upload error:', error);
      toast.error(`Failed to upload image: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = async () => {
    if (!imageUrl) return;

    try {
      // If this is an image from our bucket, try to delete it
      if (imageUrl.includes('community-content')) {
        const urlParts = imageUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];
        const folderName = urlParts[urlParts.length - 2];
        const fullPath = `${folderName}/${fileName}`;

        const { error: deleteError } = await supabase.storage
          .from('community-content')
          .remove([fullPath]);

        if (deleteError) {
          console.warn('⚠️ Could not delete image file:', deleteError);
        }
      }

      setImageUrl(null);
      onImageChange(null);
      toast.success('Image removed successfully');

    } catch (error: any) {
      console.error('❌ Image removal error:', error);
      toast.error(`Failed to remove image: ${error.message}`);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <Label className="text-sm font-medium">{label}</Label>
      <p className="text-xs text-muted-foreground">{description}</p>
      
      <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
        <CardContent className="p-4">
          {imageUrl ? (
            <div className="relative">
              <img
                src={imageUrl}
                alt="Event image"
                className="w-full h-48 object-cover rounded-lg"
              />
              {!disabled && (
                <button
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  title="Remove image"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div 
              className="h-48 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:text-gray-600 transition-colors"
              onClick={openFileDialog}
            >
              <PhotoIcon className="w-12 h-12 mb-3" />
              <p className="text-sm font-medium mb-1">Click to upload image</p>
              <p className="text-xs">or drag and drop</p>
            </div>
          )}

          {!imageUrl && (
            <div className="mt-4">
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
                ) : (
                  'Choose Image'
                )}
              </Button>
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled}
          />

          <p className="text-xs text-gray-500 mt-2">
            Max 10MB • JPEG, PNG, WebP, GIF
          </p>
        </CardContent>
      </Card>

      {imageUrl && (
        <div className="text-xs text-gray-500">
          <p>✅ Image uploaded successfully</p>
        </div>
      )}
    </div>
  );
};

export default EventImageUpload;

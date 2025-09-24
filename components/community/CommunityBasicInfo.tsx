import React, { useRef } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';
import { CommunityFormData } from './CreateCommunityWizard';
import CommunityLogoUpload from './CommunityLogoUpload';

interface CommunityBasicInfoProps {
  formData: CommunityFormData;
  setFormData: React.Dispatch<React.SetStateAction<CommunityFormData>>;
}

const CommunityBasicInfo: React.FC<CommunityBasicInfoProps> = ({ formData, setFormData }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('Image must be smaller than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          imageFile: file,
          imageUrl: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      imageFile: null,
      imageUrl: ''
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-xl font-semibold mb-2">Let's start with the basics</h3>
        <p className="text-muted-foreground">
          Give your community a name, description, and visual identity
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="community-name" className="text-sm font-medium">
            Community Name *
          </Label>
          <Input
            id="community-name"
            type="text"
            placeholder="Enter your community name..."
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="mt-1"
            maxLength={100}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {formData.name.length}/100 characters
          </p>
        </div>

        <div>
          <Label htmlFor="community-description" className="text-sm font-medium">
            Description *
          </Label>
          <Textarea
            id="community-description"
            placeholder="Describe your community's mission, goals, and what members can expect..."
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="mt-1 min-h-[120px]"
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {formData.description.length}/500 characters
          </p>
        </div>

        {/* Community Logo */}
        <CommunityLogoUpload
          currentLogoUrl={formData.logoUrl}
          onLogoChange={(logoUrl) => setFormData(prev => ({ ...prev, logoUrl: logoUrl || '' }))}
          size="lg"
          className="mb-6"
        />

        {/* Cover Image (optional) */}
        <div>
          <Label className="text-sm font-medium">Cover Image (Optional)</Label>
          <p className="text-xs text-muted-foreground mb-3">
            Upload a banner image for your community page
          </p>
          
          {formData.imageUrl ? (
            <div className="relative inline-block">
              <img
                src={formData.imageUrl}
                alt="Community cover preview"
                className="w-full max-w-md h-32 object-cover rounded-lg border"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-6 w-6"
                onClick={removeImage}
              >
                <X size={14} />
              </Button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center max-w-md">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-sm text-muted-foreground mb-2">
                Drag and drop a cover image, or click to browse
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose Cover Image
              </Button>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          
          <p className="text-xs text-muted-foreground mt-2">
            Supported formats: JPG, PNG, GIF. Max size: 5MB
          </p>
        </div>
      </div>
    </div>
  );
};

export default CommunityBasicInfo;
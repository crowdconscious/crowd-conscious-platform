import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CommunityApplicationFormProps {
  communityName: string;
  guidelines?: string | null;
  locationRequired?: boolean;
  onSubmit: (data: ApplicationData) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

interface ApplicationData {
  motivation: string;
  skillsExperience?: string;
  location?: string;
  commitmentLevel: string;
  guidelinesAccepted: boolean;
  additionalData?: Record<string, any>;
}

const CommunityApplicationForm: React.FC<CommunityApplicationFormProps> = ({
  communityName,
  guidelines,
  locationRequired,
  onSubmit,
  onCancel,
  loading
}) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<ApplicationData>({
    motivation: '',
    skillsExperience: '',
    location: '',
    commitmentLevel: '',
    guidelinesAccepted: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.motivation.trim()) {
      newErrors.motivation = 'Please explain why you want to join this community';
    }

    if (!formData.commitmentLevel) {
      newErrors.commitmentLevel = 'Please select your expected commitment level';
    }

    if (locationRequired && !formData.location?.trim()) {
      newErrors.location = 'Location is required for this community';
    }

    if (!formData.guidelinesAccepted) {
      newErrors.guidelinesAccepted = 'You must accept the community guidelines';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: 'Please complete all required fields',
        variant: 'destructive'
      });
      return;
    }

    await onSubmit(formData);
  };

  const handleInputChange = (field: keyof ApplicationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Motivation */}
      <div className="space-y-2">
        <Label htmlFor="motivation" className="text-sm font-medium">
          Why do you want to join {communityName}? <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="motivation"
          placeholder="Share your motivation for joining this community, your goals, and how you plan to contribute..."
          value={formData.motivation}
          onChange={(e) => handleInputChange('motivation', e.target.value)}
          className={`min-h-[100px] ${errors.motivation ? 'border-red-500' : ''}`}
          maxLength={1000}
        />
        {errors.motivation && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" />
            {errors.motivation}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {formData.motivation.length}/1000 characters
        </p>
      </div>

      {/* Skills and Experience */}
      <div className="space-y-2">
        <Label htmlFor="skills" className="text-sm font-medium">
          Relevant Skills & Experience
        </Label>
        <Textarea
          id="skills"
          placeholder="Describe any relevant skills, experience, or expertise you bring to the community..."
          value={formData.skillsExperience}
          onChange={(e) => handleInputChange('skillsExperience', e.target.value)}
          className="min-h-[80px]"
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground">
          {(formData.skillsExperience || '').length}/500 characters
        </p>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location" className="text-sm font-medium">
          Location {locationRequired && <span className="text-red-500">*</span>}
        </Label>
        <Input
          id="location"
          placeholder="City, State/Region, Country"
          value={formData.location}
          onChange={(e) => handleInputChange('location', e.target.value)}
          className={errors.location ? 'border-red-500' : ''}
        />
        {errors.location && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" />
            {errors.location}
          </p>
        )}
        {locationRequired && (
          <p className="text-xs text-muted-foreground">
            This community requires location information for hyper-local coordination
          </p>
        )}
      </div>

      {/* Commitment Level */}
      <div className="space-y-2">
        <Label htmlFor="commitment" className="text-sm font-medium">
          Expected Commitment Level <span className="text-red-500">*</span>
        </Label>
        <Select 
          value={formData.commitmentLevel} 
          onValueChange={(value) => handleInputChange('commitmentLevel', value)}
        >
          <SelectTrigger className={errors.commitmentLevel ? 'border-red-500' : ''}>
            <SelectValue placeholder="Select your expected level of participation" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="observer">Observer - Following discussions and updates</SelectItem>
            <SelectItem value="occasional">Occasional - Participating when possible</SelectItem>
            <SelectItem value="regular">Regular - Active weekly participation</SelectItem>
            <SelectItem value="active">Highly Active - Daily engagement and contributions</SelectItem>
            <SelectItem value="leader">Leadership - Contributing to community leadership</SelectItem>
          </SelectContent>
        </Select>
        {errors.commitmentLevel && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" />
            {errors.commitmentLevel}
          </p>
        )}
      </div>

      {/* Community Guidelines */}
      {guidelines && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-base">Community Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap max-h-40 overflow-y-auto">
              {guidelines}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Guidelines Acceptance */}
      <div className="space-y-2">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="guidelines"
            checked={formData.guidelinesAccepted}
            onCheckedChange={(checked) => handleInputChange('guidelinesAccepted', checked)}
            className={errors.guidelinesAccepted ? 'border-red-500' : ''}
          />
          <Label 
            htmlFor="guidelines" 
            className="text-sm leading-relaxed cursor-pointer"
          >
            I have read and agree to follow the community guidelines and Code of Conduct
            <span className="text-red-500 ml-1">*</span>
          </Label>
        </div>
        {errors.guidelinesAccepted && (
          <p className="text-sm text-red-500 flex items-center gap-1 ml-6">
            <AlertTriangle className="w-4 h-4" />
            {errors.guidelinesAccepted}
          </p>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="flex-1"
        >
          {loading ? 'Submitting...' : 'Submit Application'}
        </Button>
      </div>

      <div className="text-xs text-muted-foreground text-center pt-2">
        Your application will be reviewed by community moderators. You'll receive a notification once it's processed.
      </div>
    </form>
  );
};

export default CommunityApplicationForm;
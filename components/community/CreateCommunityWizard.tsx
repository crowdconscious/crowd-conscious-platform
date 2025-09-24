import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import CommunityBasicInfo from './CommunityBasicInfo';
import CommunityValuesSelection from './CommunityValuesSelection';
import CommunityLocationStep from './CommunityLocationStep';
import CommunityMembershipRules from './CommunityMembershipRules';
import CommunityReviewStep from './CommunityReviewStep';

interface CreateCommunityWizardProps {
  onComplete?: (communityId: string) => void;
  onCancel?: () => void;
}

export interface CommunityFormData {
  name: string;
  description: string;
  imageFile: File | null;
  imageUrl: string;
  logoUrl: string; // New field for logo
  coreValues: string[];
  membershipType: 'open' | 'application' | 'invite';
  questionnaire: Array<{
    question: string;
    type: 'text' | 'number' | 'multiple_choice';
    options?: string[];
    required: boolean;
  }>;
  passingScore: number;
  // Location data
  locationAddress: string;
  locationLatitude: number | null;
  locationLongitude: number | null;
}

const CreateCommunityWizard: React.FC<CreateCommunityWizardProps> = ({ onComplete, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<CommunityFormData>({
    name: '',
    description: '',
    imageFile: null,
    imageUrl: '',
    logoUrl: '', // Initialize logo URL
    coreValues: [],
    membershipType: 'open',
    questionnaire: [],
    passingScore: 70,
    // Location defaults
    locationAddress: '',
    locationLatitude: null,
    locationLongitude: null
  });

  const steps = [
    { id: 1, title: 'Basic Information', component: CommunityBasicInfo },
    { id: 2, title: 'Core Values', component: CommunityValuesSelection },
    { id: 3, title: 'Location', component: CommunityLocationStep },
    { id: 4, title: 'Membership Rules', component: CommunityMembershipRules },
    { id: 5, title: 'Review & Create', component: CommunityReviewStep }
  ];

  const currentStepData = steps.find(step => step.id === currentStep);
  const CurrentStepComponent = currentStepData?.component;

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        if (!formData.name.trim()) {
          toast.error('Community name is required');
          return false;
        }
        if (!formData.description.trim()) {
          toast.error('Community description is required');
          return false;
        }
        return true;
      case 2:
        if (formData.coreValues.length < 3) {
          toast.error('Please select at least 3 core values');
          return false;
        }
        return true;
      case 3:
        if (!formData.locationAddress.trim()) {
          toast.error('Please select a location for your community');
          return false;
        }
        if (!formData.locationLatitude || !formData.locationLongitude) {
          toast.error('Please select a valid location from the dropdown');
          return false;
        }
        return true;
      case 4:
        if (formData.membershipType === 'application' && formData.questionnaire.length === 0) {
          toast.error('Please add at least one question for applications');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      let imageUrl = formData.imageUrl;
      
      // Upload image if provided
      if (formData.imageFile) {
        const fileExt = formData.imageFile.name.split('.').pop();
        const fileName = `community-${Date.now()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('community-images')
          .upload(fileName, formData.imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('community-images')
          .getPublicUrl(fileName);
        
        imageUrl = publicUrl;
      }

      // Prepare questionnaire data if needed
      let questionnaireData = null;
      if (formData.membershipType === 'application' && formData.questionnaire.length > 0) {
        questionnaireData = {
          questions: formData.questionnaire,
          passing_score: formData.passingScore
        };
      }

      // Use the database function to create community with all associated records
      const { data: communityId, error } = await supabase.rpc('handle_community_creation', {
        p_name: formData.name,
        p_description: formData.description,
        p_creator_id: user.id,
        p_core_values: formData.coreValues,
        p_image_url: imageUrl,
        p_logo_url: formData.logoUrl || null,
        p_invitation_rules: {
          type: formData.membershipType,
          requires_approval: formData.membershipType !== 'open'
        },
        p_questionnaire: questionnaireData,
        p_location_address: formData.locationAddress || null,
        p_location_latitude: formData.locationLatitude || null,
        p_location_longitude: formData.locationLongitude || null
      });

      if (error) throw error;

      toast.success('Community created successfully!');
      onComplete?.(communityId);
    } catch (error: any) {
      console.error('Error creating community:', error);
      toast.error(error.message || 'Failed to create community');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="bg-card border">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Create Community</CardTitle>
              <p className="text-muted-foreground mt-1">
                Step {currentStep} of {steps.length}: {currentStepData?.title}
              </p>
            </div>
            {onCancel && (
              <Button variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
          <div className="mt-4">
            <Progress value={progress} className="w-full" />
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {CurrentStepComponent && (
            <CurrentStepComponent 
              formData={formData} 
              setFormData={setFormData}
            />
          )}
          
          <div className="flex items-center justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Previous
            </Button>
            
            {currentStep === steps.length ? (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90"
              >
                {isSubmitting ? 'Creating...' : 'Create Community'}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (validateCurrentStep()) {
                    handleNext();
                  }
                }}
                className="flex items-center gap-2"
              >
                Next
                <ArrowRight size={16} />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateCommunityWizard;
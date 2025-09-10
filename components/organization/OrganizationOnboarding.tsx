
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Building, Users, Award, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBusinessManagement } from '@/hooks/useBusinessManagement';
import BusinessProfileForm from '../forms/BusinessProfileForm';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';

interface OrganizationOnboardingProps {
  onComplete?: () => void;
}

const OrganizationOnboarding: React.FC<OrganizationOnboardingProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const { businessStatus, refreshStatus } = useBusinessManagement();
  const { businessData, isSubmitting, handleInputChange, saveBusinessProfile } = useBusinessProfile();
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    {
      id: 1,
      title: 'Business Profile',
      description: 'Set up your organization details',
      icon: Building,
      completed: businessStatus?.hasProfile || false
    },
    {
      id: 2,
      title: 'Organization Features',
      description: 'Access team management tools',
      icon: Users,
      completed: businessStatus?.hasProfile && businessStatus?.hasLocation
    },
    {
      id: 3,
      title: 'Certifications',
      description: 'Apply for sustainability certifications',
      icon: Award,
      completed: businessStatus?.canApplyForCertifications || false
    }
  ];

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await saveBusinessProfile();
    if (success) {
      await refreshStatus();
      setCurrentStep(2);
    }
  };

  const handleComplete = () => {
    onComplete?.();
  };

  const currentStepData = steps.find(step => step.id === currentStep);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-green-500 text-white px-4 py-2 rounded-full">
          <Sparkles className="w-4 h-4" />
          <span className="font-medium">Pro Organization Setup</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome to Your Organization</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          As a Pro user, you get access to powerful organization features. Let's get your business set up in just a few steps.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-center">
        <div className="flex items-center space-x-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = step.completed;
            
            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center space-y-2">
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all
                    ${isCompleted 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : isActive 
                        ? 'bg-teal-500 border-teal-500 text-white' 
                        : 'bg-gray-100 dark:bg-gray-700 border-gray-300 text-gray-400'
                    }
                  `}>
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  <div className="text-center">
                    <div className={`font-medium ${isActive ? 'text-teal-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}`}>
                      {step.title}
                    </div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-gray-300 mx-4" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {currentStepData && <currentStepData.icon className="w-5 h-5 text-teal-600" />}
            <span>Step {currentStep}: {currentStepData?.title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-700">
                  <strong>Pro Benefits:</strong> Your organization will be automatically approved and appear on the map immediately after completing this step.
                </p>
              </div>
              <BusinessProfileForm
                businessData={businessData}
                isSubmitting={isSubmitting}
                onInputChange={handleInputChange}
                onSubmit={handleProfileSubmit}
              />
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6 text-center">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-green-800 mb-2">Organization Ready!</h3>
                <p className="text-green-700 mb-4">
                  Your organization has been set up and approved. You now have access to:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Team member management</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Organization polls</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Map visibility</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Certification applications</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => setCurrentStep(3)}
                className="bg-teal-600 hover:bg-teal-700"
              >
                Continue to Certifications
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6 text-center">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <Award className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-yellow-800 mb-2">Ready for Certifications</h3>
                <p className="text-yellow-700 mb-4">
                  Your organization can now apply for sustainability certifications to showcase your commitment to conscious business practices.
                </p>
                <div className="bg-white rounded-lg p-4 border border-yellow-200">
                  <p className="text-sm text-gray-600">
                    You can apply for certifications anytime from your dashboard. Each certification helps build trust with customers and partners.
                  </p>
                </div>
              </div>
              <div className="flex justify-center space-x-4">
                <Button 
                  variant="outline"
                  onClick={handleComplete}
                  className="border-gray-300"
                >
                  Complete Setup
                </Button>
                <Button 
                  onClick={handleComplete}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="bg-gray-50 dark:bg-gray-800 border-gray-200">
        <CardContent className="p-4">
          <div className="text-center">
            <h4 className="font-medium text-gray-800 mb-2">Need Help?</h4>
            <p className="text-sm text-gray-600">
              If you have questions about setting up your organization, contact our support team or check the documentation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationOnboarding;

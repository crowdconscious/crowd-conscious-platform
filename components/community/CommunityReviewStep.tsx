import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Lock, Mail, FileText, MapPin } from 'lucide-react';
import { CORE_VALUES } from '@/constants/coreValues';
import { CommunityFormData } from './CreateCommunityWizard';

interface CommunityReviewStepProps {
  formData: CommunityFormData;
  setFormData: React.Dispatch<React.SetStateAction<CommunityFormData>>;
}

const CommunityReviewStep: React.FC<CommunityReviewStepProps> = ({ formData }) => {
  const membershipTypeConfig = {
    open: { label: 'Open Community', icon: Users, description: 'Anyone can join immediately' },
    application: { label: 'Application Required', icon: Lock, description: 'Members must apply and be approved' },
    invite: { label: 'Invite Only', icon: Mail, description: 'Members need invitations to join' }
  };

  const selectedConfig = membershipTypeConfig[formData.membershipType];
  const IconComponent = selectedConfig.icon;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-xl font-semibold mb-2">Review Your Community</h3>
        <p className="text-muted-foreground">
          Review all details before creating your community
        </p>
      </div>

      {/* Community Preview */}
      <Card className="overflow-hidden">
        <div className="relative">
          {formData.imageUrl ? (
            <img
              src={formData.imageUrl}
              alt="Community cover"
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
              <div className="text-center">
                <Users size={48} className="mx-auto text-primary/50 mb-2" />
                <p className="text-muted-foreground">No cover image</p>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-4">
              {/* Community Logo */}
              {formData.logoUrl ? (
                <img
                  src={formData.logoUrl}
                  alt="Community logo"
                  className="w-16 h-16 rounded-full border-2 border-white object-cover bg-white"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border-2 border-white bg-white/10 flex items-center justify-center">
                  <Users size={24} className="text-white" />
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">{formData.name}</h2>
                <p className="text-white/90 line-clamp-2">{formData.description}</p>
              </div>
            </div>
          </div>
        </div>
        
        <CardContent className="p-6">
          {/* Core Values */}
          <div className="mb-6">
            <h4 className="font-medium mb-3">Core Values</h4>
            <div className="flex flex-wrap gap-2">
              {formData.coreValues.map(valueId => {
                const value = CORE_VALUES.find(v => v.id === valueId);
                if (!value) return null;
                const ValueIcon = value.icon;
                
                return (
                  <Badge key={valueId} variant="default" className="flex items-center gap-2">
                    <ValueIcon size={14} />
                    {value.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Location */}
          {formData.locationAddress && (
            <div className="mb-6">
              <h4 className="font-medium mb-3">Community Location</h4>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <MapPin size={20} className="text-muted-foreground" />
                <div>
                  <div className="font-medium">{formData.locationAddress}</div>
                  {formData.locationLatitude && formData.locationLongitude && (
                    <div className="text-sm text-muted-foreground">
                      {formData.locationLatitude.toFixed(6)}, {formData.locationLongitude.toFixed(6)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Membership Rules */}
          <div className="mb-6">
            <h4 className="font-medium mb-3">Membership Rules</h4>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <IconComponent size={20} className="text-muted-foreground" />
              <div>
                <div className="font-medium">{selectedConfig.label}</div>
                <div className="text-sm text-muted-foreground">{selectedConfig.description}</div>
              </div>
            </div>
          </div>

          {/* Questionnaire Preview */}
          {formData.membershipType === 'application' && formData.questionnaire.length > 0 && (
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <FileText size={16} />
                Application Questions ({formData.questionnaire.length})
              </h4>
              <div className="space-y-3">
                {formData.questionnaire.map((question, index) => (
                  <Card key={index} className="border-l-4 border-l-primary">
                    <CardContent className="pt-4">
                      <p className="font-medium">{question.question}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="capitalize">{question.type.replace('_', ' ')}</span>
                        <span>{question.required ? 'Required' : 'Optional'}</span>
                        {question.options && (
                          <span>{question.options.length} options</span>
                        )}
                      </div>
                      {question.options && (
                        <div className="mt-2 text-sm">
                          <span className="text-muted-foreground">Options: </span>
                          {question.options.join(', ')}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
                <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm">
                    <span className="font-medium">Passing Score:</span> {formData.passingScore}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-muted/50 p-4 rounded-lg">
        <h4 className="font-medium mb-2">What happens next?</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Your community will be created and you'll be added as the founder</li>
          <li>• You can invite others to join or collaborate</li>
          <li>• Members can start creating posts and participating in activities</li>
          <li>• You can add funding needs and track community progress</li>
        </ul>
      </div>
    </div>
  );
};

export default CommunityReviewStep;
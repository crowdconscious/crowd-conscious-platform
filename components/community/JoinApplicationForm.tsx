import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { X } from 'lucide-react';

interface JoinApplicationFormProps {
  communityName: string;
  certificationId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const JoinApplicationForm: React.FC<JoinApplicationFormProps> = ({
  communityName,
  certificationId,
  onClose,
  onSuccess
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    motivation: '',
    experience: '',
    contribution: '',
    availability: '',
    agreeToTerms: false,
    agreeToGuidelines: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to submit an application',
        variant: 'destructive'
      });
      return;
    }

    if (!formData.agreeToTerms || !formData.agreeToGuidelines) {
      toast({
        title: 'Agreement required',
        description: 'Please agree to the terms and community guidelines',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    
    try {
      // For now, we'll create a collaboration request as a proxy for community membership application
      const { error } = await supabase
        .from('certification_collaboration_requests')
        .insert({
          certification_id: certificationId,
          requester_id: user.id,
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: 'Application submitted!',
        description: 'Your application has been sent to the community moderators for review.'
      });
      
      onSuccess();
    } catch (error: any) {
      console.error('Error submitting application:', error);
      toast({
        title: 'Submission failed',
        description: error.message || 'Please try again later',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Join {communityName}</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="motivation">Why do you want to join this community? *</Label>
              <Textarea
                id="motivation"
                placeholder="Share your motivation for joining and what you hope to achieve..."
                value={formData.motivation}
                onChange={(e) => handleInputChange('motivation', e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Relevant experience or background</Label>
              <Textarea
                id="experience"
                placeholder="Tell us about your experience in sustainability, business validation, or related fields..."
                value={formData.experience}
                onChange={(e) => handleInputChange('experience', e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contribution">How can you contribute to the community? *</Label>
              <Textarea
                id="contribution"
                placeholder="Describe how you plan to contribute (e.g., validation work, governance participation, expertise sharing)..."
                value={formData.contribution}
                onChange={(e) => handleInputChange('contribution', e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="availability">Time commitment and availability</Label>
              <Input
                id="availability"
                placeholder="e.g., 2-3 hours per week, weekends only, etc."
                value={formData.availability}
                onChange={(e) => handleInputChange('availability', e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="terms"
                  checked={formData.agreeToTerms}
                  onCheckedChange={(checked) => handleInputChange('agreeToTerms', checked as boolean)}
                />
                <Label htmlFor="terms" className="text-sm">
                  I agree to the platform terms of service and privacy policy *
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="guidelines"
                  checked={formData.agreeToGuidelines}
                  onCheckedChange={(checked) => handleInputChange('agreeToGuidelines', checked as boolean)}
                />
                <Label htmlFor="guidelines" className="text-sm">
                  I agree to follow the community guidelines and participate constructively *
                </Label>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="font-medium mb-2">What happens next?</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Your application will be reviewed by community moderators</li>
                <li>• You may be contacted for additional information</li>
                <li>• Review typically takes 3-5 business days</li>
                <li>• You'll be notified via email of the decision</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || !formData.motivation || !formData.contribution || !formData.agreeToTerms || !formData.agreeToGuidelines}
                className="flex-1"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JoinApplicationForm;
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarIcon, Trophy, BarChart, Target, MapPin, Clock, Users } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import PollOptionsBuilder from './PollOptionsBuilder';
import ImpactMetricsBuilder from './ImpactMetricsBuilder';

interface CreateActionFormProps {
  communityId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const actionTypes = [
  { value: 'event', label: 'Event', icon: CalendarIcon, description: 'Community gatherings and activities' },
  { value: 'challenge', label: 'Challenge', icon: Trophy, description: 'Community-wide challenges and competitions' },
  { value: 'poll', label: 'Poll', icon: BarChart, description: 'Community voting and surveys' },
  { value: 'initiative', label: 'Initiative', icon: Target, description: 'Long-term community projects' }
];

const CreateActionForm: React.FC<CreateActionFormProps> = ({ communityId, onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    title: '',
    description: '',
    location: '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    requiredValidations: 3,
    impactMetrics: [] as any[],
    pollOptions: [] as string[]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to create an action');
      return;
    }

    if (!formData.type || !formData.title.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create the action
      const { data: action, error: actionError } = await supabase
        .from('actions')
        .insert({
          community_id: communityId,
          type: formData.type,
          title: formData.title,
          description: formData.description,
          location: formData.location || null,
          start_date: formData.startDate?.toISOString() || null,
          end_date: formData.endDate?.toISOString() || null,
          required_validations: formData.requiredValidations,
          impact_metrics: formData.impactMetrics.length > 0 ? formData.impactMetrics : null,
          created_by: user.id
        })
        .select()
        .single();

      if (actionError) throw actionError;

      // If it's a poll, create the poll options
      if (formData.type === 'poll' && formData.pollOptions.length > 0) {
        const { error: pollError } = await supabase
          .from('community_polls')
          .insert({
            creator_id: user.id,
            community_id: communityId,
            question: formData.title,
            description: formData.description,
            poll_type: 'multiple_choice',
            action_id: action.id
          });

        if (pollError) console.error('Error creating poll:', pollError);
      }

      toast.success(`${formData.type} created successfully! Awaiting validation.`);
      onSuccess?.();
    } catch (error: any) {
      console.error('Error creating action:', error);
      toast.error(error.message || 'Failed to create action');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedType = actionTypes.find(type => type.value === formData.type);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {selectedType && <selectedType.icon size={20} />}
          Create Community Action
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Action Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Action Type *</Label>
            <div className="grid grid-cols-2 gap-3">
              {actionTypes.map(type => {
                const IconComponent = type.icon;
                return (
                  <div
                    key={type.value}
                    className={cn(
                      "p-4 border-2 rounded-lg cursor-pointer transition-all hover:scale-105",
                      formData.type === type.value
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    )}
                    onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <IconComponent size={20} className={formData.type === type.value ? "text-primary" : "text-muted-foreground"} />
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder={`Enter ${selectedType?.label.toLowerCase() || 'action'} title...`}
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder={`Describe your ${selectedType?.label.toLowerCase() || 'action'}...`}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="min-h-[100px]"
              maxLength={500}
            />
          </div>

          {/* Event-specific fields */}
          {formData.type === 'event' && (
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium flex items-center gap-2">
                <CalendarIcon size={16} />
                Event Details
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Start Date */}
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.startDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.startDate ? format(formData.startDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.startDate}
                        onSelect={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        className="p-3 pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.endDate ? format(formData.endDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.endDate}
                        onSelect={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
                        disabled={(date) => date < (formData.startDate || new Date())}
                        initialFocus
                        className="p-3 pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin size={14} />
                  Location
                </Label>
                <Input
                  id="location"
                  placeholder="Enter event location..."
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* Poll-specific fields */}
          {formData.type === 'poll' && (
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium flex items-center gap-2">
                <BarChart size={16} />
                Poll Options
              </h4>
              <PollOptionsBuilder
                options={formData.pollOptions}
                onChange={(options) => setFormData(prev => ({ ...prev, pollOptions: options }))}
              />
            </div>
          )}

          {/* Impact Metrics */}
          <ImpactMetricsBuilder
            metrics={formData.impactMetrics}
            onChange={(metrics) => setFormData(prev => ({ ...prev, impactMetrics: metrics }))}
          />

          {/* Required Validations */}
          <div className="space-y-2">
            <Label htmlFor="validations" className="flex items-center gap-2">
              <Users size={14} />
              Required Validations
            </Label>
            <div className="flex items-center gap-4">
              <Input
                id="validations"
                type="number"
                min={1}
                max={10}
                value={formData.requiredValidations}
                onChange={(e) => setFormData(prev => ({ ...prev, requiredValidations: parseInt(e.target.value) || 3 }))}
                className="w-24"
              />
              <span className="text-sm text-muted-foreground">
                stakeholders must approve this action
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-4 border-t">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button 
              type="submit" 
              disabled={isSubmitting || !formData.type || !formData.title.trim()}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Clock className="animate-spin" size={16} />
                  Creating...
                </>
              ) : (
                <>
                  Create {selectedType?.label || 'Action'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateActionForm;
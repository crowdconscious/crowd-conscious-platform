
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import AddBusinessModal from './AddBusinessModal';

interface CreatePollProps {
  onBeforeCreate?: () => Promise<boolean>;
  onPollCreated?: () => void;
  onClose?: () => void;
}

const CreatePoll: React.FC<CreatePollProps> = ({ onBeforeCreate, onPollCreated, onClose }) => {
  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [pollType, setPollType] = useState<'multiple_choice' | 'text_response'>('multiple_choice');
  const [expiresAt, setExpiresAt] = useState<Date | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [membersOnly, setMembersOnly] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [businessLocations, setBusinessLocations] = useState<{ id: string; name: string }[]>([]);
  const [showAddBusiness, setShowAddBusiness] = useState(false);

  const refreshBusinessLocations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('business_members')
        .select('business_id, can_create_polls, business_locations!inner(id, name, status)')
        .eq('user_id', user.id)
        .eq('status', 'accepted')
        .eq('business_locations.status', 'approved');

      if (error) {
        console.error('Error fetching business locations:', error);
        return;
      }

      const locationsFromMemberships = (data || [])
        .filter((item: any) => item.can_create_polls)
        .map((item: any) => ({
          id: item.business_id,
          name: item.business_locations?.name || 'Unknown Location'
        }));

      // Also include businesses the user owns directly (in case no membership row exists)
      const { data: owned, error: ownedError } = await supabase
        .from('business_locations')
        .select('id, name, status')
        .eq('owner_id', user.id)
        .eq('status', 'approved');

      if (ownedError) {
        console.error('Error fetching owned businesses:', ownedError);
      }

      const combined = [
        ...locationsFromMemberships,
        ...((owned || []).map((b: any) => ({ id: b.id, name: b.name })))
      ];

      // Deduplicate by id
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());

      setBusinessLocations(unique);
    } catch (error) {
      console.error('Error fetching business locations:', error);
    }
  };

  useEffect(() => {
    refreshBusinessLocations();
  }, [user]);

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    const newOptions = [...options];
    newOptions.splice(index, 1);
    setOptions(newOptions);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check tier limits before proceeding
    if (onBeforeCreate) {
      const canProceed = await onBeforeCreate();
      if (!canProceed) {
        return;
      }
    }

    if (!question.trim()) {
      toast({
        title: "Error",
        description: "Please enter a poll question",
        variant: "destructive",
      });
      return;
    }

    if (pollType === 'multiple_choice' && options.filter(opt => opt.trim()).length < 2) {
      toast({
        title: "Error", 
        description: "Please add at least 2 options for multiple choice polls",
        variant: "destructive",
      });
      return;
    }

    if (!selectedBusinessId) {
      toast({
        title: "Organization required",
        description: "Please select an organization to attribute this poll.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const expiresAtString = expiresAt ? format(expiresAt, 'yyyy-MM-dd HH:mm:ss') : null;

      const { data: poll, error: pollError } = await supabase
        .from('community_polls')
        .insert({
          question: question.trim(),
          description: description.trim() || null,
          poll_type: pollType,
          creator_id: user.id,
          expires_at: expiresAtString,
          business_id: selectedBusinessId || null,
          is_organization_poll: !!selectedBusinessId,
          organization_members_only: membersOnly
        })
        .select()
        .single();

      if (pollError) throw pollError;

      if (pollType === 'multiple_choice') {
        const pollOptions = options
          .filter(opt => opt.trim())
          .map(opt => ({
            poll_id: poll.id,
            option_text: opt.trim()
          }));

        const { error: optionsError } = await supabase
          .from('poll_options')
          .insert(pollOptions);

        if (optionsError) throw optionsError;
      }

      toast({
        title: "Success!",
        description: "Poll created successfully",
      });

      // Reset form
      setQuestion('');
      setDescription('');
      setOptions(['', '']);
      setExpiresAt(undefined);
      setSelectedBusinessId(null);
      setMembersOnly(false);
      
      if (onPollCreated) {
        onPollCreated();
      }
      
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error creating poll:', error);
      toast({
        title: "Error",
        description: "Failed to create poll. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Card className="bg-gray-900 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Create a Poll</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="question" className="text-gray-300">Question</Label>
              <Input
                type="text"
                id="question"
                className="bg-gray-800 border-gray-700 text-white"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-300">Description</Label>
              <Textarea
                id="description"
                className="bg-gray-800 border-gray-700 text-white"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <Label className="text-gray-300">Poll Type</Label>
              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant={pollType === 'multiple_choice' ? 'default' : 'outline'}
                  className={pollType === 'multiple_choice' ? 'bg-teal-500 text-white' : 'border-gray-700 text-gray-300'}
                  onClick={() => setPollType('multiple_choice')}
                >
                  Multiple Choice
                </Button>
                <Button
                  type="button"
                  variant={pollType === 'text_response' ? 'default' : 'outline'}
                  className={pollType === 'text_response' ? 'bg-teal-500 text-white' : 'border-gray-700 text-gray-300'}
                  onClick={() => setPollType('text_response')}
                >
                  Text Response
                </Button>
              </div>
            </div>

            {pollType === 'multiple_choice' && (
              <div className="space-y-2">
                <Label className="text-gray-300">Options</Label>
                {options.map((option, index) => (
                  <div key={index} className="flex space-x-2">
                    <Input
                      type="text"
                      className="bg-gray-800 border-gray-700 text-white"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                    />
                    <Button type="button" variant="outline" className="border-red-500 text-red-400 hover:bg-red-500/10" onClick={() => removeOption(index)}>
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" className="border-teal-500 text-teal-400 hover:bg-teal-500/10" onClick={addOption}>
                  Add Option
                </Button>
              </div>
            )}

            <div>
              <Label className="text-gray-300">Expires At (Optional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !expiresAt && "text-muted-foreground"
                    )}
                  >
                    {expiresAt ? (
                      format(expiresAt, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={expiresAt}
                    onSelect={setExpiresAt}
                    disabled={(date) =>
                      date < new Date()
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {businessLocations.length > 0 && (
              <div>
                <Label htmlFor="business" className="text-gray-300">Select Organization (Required)</Label>
                <Select onValueChange={(value) => setSelectedBusinessId(value)} >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white w-full">
                    <SelectValue placeholder="Select organization" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessLocations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>{location.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {businessLocations.length === 0 && (
              <div className="text-sm text-gray-400 flex items-center justify-between p-3 border border-gray-700 rounded-md">
                <span>You need an approved business to create polls.</span>
                <Button type="button" variant="outline" onClick={() => setShowAddBusiness(true)}>
                  Add Business
                </Button>
              </div>
            )}

            {selectedBusinessId && (
              <div>
                <Label htmlFor="membersOnly" className="text-gray-300 flex items-center space-x-2">
                  <Input
                    type="checkbox"
                    id="membersOnly"
                    checked={membersOnly}
                    onChange={(e) => setMembersOnly(e.target.checked)}
                    className="mr-2"
                  />
                  <span>Only visible to organization members</span>
                </Label>
              </div>
            )}

            <Button type="submit" disabled={isSubmitting || !selectedBusinessId} className="w-full">
              {isSubmitting ? 'Submitting...' : 'Create Poll'}
            </Button>

            {/* Add Business Modal */}
            {showAddBusiness && (
              <AddBusinessModal
                open={showAddBusiness}
                onOpenChange={(open) => {
                  setShowAddBusiness(open);
                  if (!open) {
                    refreshBusinessLocations();
                  }
                }}
              />
            )}

          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreatePoll;

import React, { useState } from 'react';
import { Plus, X, Target, MapPin, Users, Award, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAvailableCertifications } from '@/hooks/certification/useAvailableCertifications';
import { useChallenges } from '@/hooks/useChallenges';
import { useAuth } from '@/contexts/AuthContext';
import { useTierSystem } from '@/hooks/useTierSystem';
import FlyerUpload from './FlyerUpload';
import ExternalLinkInput from './ExternalLinkInput';

interface CreateChallengeProps {
  onClose?: () => void;
}

const CreateChallenge: React.FC<CreateChallengeProps> = ({ onClose }) => {
  const { user } = useAuth();
  const { createChallenge, isCreating } = useChallenges();
  const { data: certifications = [] } = useAvailableCertifications();
  const { currentTier } = useTierSystem();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('');
  const [certificationId, setCertificationId] = useState('');
  const [flyerImageUrl, setFlyerImageUrl] = useState<string | null>(null);
  const [externalLink, setExternalLink] = useState('');

  // Check if user has pro/premium access
  const isPremiumUser = currentTier === 'pro' || currentTier === 'premium';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !startDate || !endDate) return;

    const challengeData = {
      title: title.trim(),
      description: description.trim() || undefined,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      maxParticipants: maxParticipants ? parseInt(maxParticipants) : undefined,
      certificationId: certificationId || undefined,
      flyerImageUrl,
      externalLink: externalLink.trim() || undefined
    };

    createChallenge(challengeData);

    // Reset form
    setTitle('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setMaxParticipants('');
    setCertificationId('');
    setFlyerImageUrl(null);
    setExternalLink('');
    onClose?.();
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-blue-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Create Sustainability Challenge</h3>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={20} />
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            Challenge Title *
          </Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="30-Day Zero Waste Challenge"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            Description
          </Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the challenge and what participants need to do..."
            rows={3}
          />
        </div>

        <ExternalLinkInput
          value={externalLink}
          onChange={setExternalLink}
          label="External Challenge Details"
          placeholder="https://forms.google.com/challenge-submission"
          isPremiumUser={isPremiumUser}
        />

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            <Award className="w-4 h-4 inline mr-1" />
            Related Certification (Optional)
          </Label>
          <Select value={certificationId} onValueChange={setCertificationId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a certification this challenge aligns with..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No specific certification</SelectItem>
              {certifications.map((cert) => (
                <SelectItem key={cert.id} value={cert.id}>
                  {cert.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <FlyerUpload 
          onImageUpload={setFlyerImageUrl}
          currentImageUrl={flyerImageUrl}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              <Calendar className="w-4 h-4 inline mr-1" />
              Start Date *
            </Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={today}
              required
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              End Date *
            </Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || today}
              required
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            <Users className="w-4 h-4 inline mr-1" />
            Max Participants
          </Label>
          <Input
            type="number"
            value={maxParticipants}
            onChange={(e) => setMaxParticipants(e.target.value)}
            placeholder="100"
            min="1"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button 
            type="submit" 
            disabled={isCreating || !title.trim() || !startDate || !endDate}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            {isCreating ? 'Creating Challenge...' : 'Create Challenge'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateChallenge;

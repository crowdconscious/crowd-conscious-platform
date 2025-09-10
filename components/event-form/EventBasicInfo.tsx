
import React from 'react';
import { Award } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EventBasicInfoProps {
  title: string;
  setTitle: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  certificationId: string;
  setCertificationId: (value: string) => void;
  certifications: Array<{ id: string; name: string }>;
}

const EventBasicInfo: React.FC<EventBasicInfoProps> = ({
  title,
  setTitle,
  description,
  setDescription,
  certificationId,
  setCertificationId,
  certifications
}) => {
  return (
    <>
      <div>
        <Label className="text-sm font-medium text-gray-700 mb-2 block">
          Event Title *
        </Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Zero Waste Workshop"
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
          placeholder="Describe what the event is about..."
          rows={3}
        />
      </div>

      <div>
        <Label className="text-sm font-medium text-gray-700 mb-2 block">
          <Award className="w-4 h-4 inline mr-1" />
          Related Certification (Optional)
        </Label>
        <Select value={certificationId} onValueChange={setCertificationId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a certification this event aligns with..." />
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
    </>
  );
};

export default EventBasicInfo;

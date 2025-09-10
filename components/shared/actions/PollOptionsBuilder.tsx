import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2 } from 'lucide-react';

interface PollOptionsBuilderProps {
  options: string[];
  onChange: (options: string[]) => void;
}

const PollOptionsBuilder: React.FC<PollOptionsBuilderProps> = ({ options, onChange }) => {
  const addOption = () => {
    onChange([...options, '']);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    onChange(newOptions);
  };

  const removeOption = (index: number) => {
    onChange(options.filter((_, i) => i !== index));
  };

  // Ensure at least 2 options
  if (options.length === 0) {
    onChange(['', '']);
  }

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium">Poll Options</Label>
      
      <div className="space-y-3">
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="flex-1">
              <Input
                placeholder={`Option ${index + 1}`}
                value={option}
                onChange={(e) => updateOption(index, e.target.value)}
                maxLength={100}
              />
            </div>
            {options.length > 2 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeOption(index)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 size={16} />
              </Button>
            )}
          </div>
        ))}
      </div>

      {options.length < 6 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addOption}
          className="flex items-center gap-2"
        >
          <Plus size={16} />
          Add Option
        </Button>
      )}

      <p className="text-xs text-muted-foreground">
        Add 2-6 options for community members to vote on
      </p>
    </div>
  );
};

export default PollOptionsBuilder;
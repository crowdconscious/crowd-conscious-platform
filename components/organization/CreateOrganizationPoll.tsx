
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X, Calendar } from 'lucide-react';
import { usePolls } from '@/hooks/usePolls';

interface CreateOrganizationPollProps {
  businessId: string;
  onClose: () => void;
}

const CreateOrganizationPoll: React.FC<CreateOrganizationPollProps> = ({ 
  businessId, 
  onClose 
}) => {
  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [pollType, setPollType] = useState<'multiple_choice' | 'text_response'>('multiple_choice');
  const [options, setOptions] = useState(['', '']);
  const [expiresAt, setExpiresAt] = useState('');
  
  const { createPoll, isCreatingPoll } = usePolls();

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) return;
    
    if (pollType === 'multiple_choice' && options.filter(opt => opt.trim()).length < 2) {
      return;
    }

    const expirationDate = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    createPoll({
      question: question.trim(),
      description: description.trim() || undefined,
      pollType,
      options: pollType === 'multiple_choice' ? options.filter(opt => opt.trim()) : undefined,
      expiresAt: expirationDate,
      isOrganizationPoll: true,
      businessId
    });

    onClose();
  };

  return (
    <Card className="bg-gray-700 border-gray-600">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">Create Organization Poll</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              placeholder="What would you like to ask your organization?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="bg-gray-600 border-gray-500 text-white"
              maxLength={200}
            />
            <div className="text-xs text-gray-400 mt-1">
              {question.length}/200 characters
            </div>
          </div>

          <Textarea
            placeholder="Add a description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-gray-600 border-gray-500 text-white"
            rows={2}
            maxLength={500}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Poll Type
              </label>
              <Select value={pollType} onValueChange={(value) => setPollType(value as any)}>
                <SelectTrigger className="bg-gray-600 border-gray-500 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                  <SelectItem value="text_response">Text Response</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Calendar size={16} className="inline mr-1" />
                Expires At
              </label>
              <Input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="bg-gray-600 border-gray-500 text-white"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
          </div>

          {pollType === 'multiple_choice' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Poll Options
              </label>
              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Option ${index + 1}`}
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      className="bg-gray-600 border-gray-500 text-white"
                      maxLength={100}
                    />
                    {options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOption(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <X size={16} />
                      </Button>
                    )}
                  </div>
                ))}
                
                {options.length < 5 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={addOption}
                    className="text-teal-400 hover:text-teal-300"
                  >
                    <Plus size={16} className="mr-1" />
                    Add Option
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={
                !question.trim() || 
                (pollType === 'multiple_choice' && options.filter(opt => opt.trim()).length < 2) ||
                isCreatingPoll
              }
              className="bg-teal-500 hover:bg-teal-600"
            >
              {isCreatingPoll ? 'Creating...' : 'Create Poll'}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateOrganizationPoll;

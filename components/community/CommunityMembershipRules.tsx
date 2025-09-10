import React, { useState } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Users, Lock, Mail } from 'lucide-react';
import { CommunityFormData } from './CreateCommunityWizard';

interface CommunityMembershipRulesProps {
  formData: CommunityFormData;
  setFormData: React.Dispatch<React.SetStateAction<CommunityFormData>>;
}

const CommunityMembershipRules: React.FC<CommunityMembershipRulesProps> = ({ formData, setFormData }) => {
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    type: 'text' as 'text' | 'number' | 'multiple_choice',
    options: [''],
    required: true
  });

  const membershipOptions = [
    {
      value: 'open',
      label: 'Open Community',
      description: 'Anyone can join immediately',
      icon: Users
    },
    {
      value: 'application',
      label: 'Application Required',
      description: 'Members must fill out a questionnaire and be approved',
      icon: Lock
    },
    {
      value: 'invite',
      label: 'Invite Only',
      description: 'Members can only join through direct invitations',
      icon: Mail
    }
  ];

  const addQuestion = () => {
    if (!newQuestion.question.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      questionnaire: [...prev.questionnaire, {
        question: newQuestion.question,
        type: newQuestion.type,
        options: newQuestion.type === 'multiple_choice' ? newQuestion.options.filter(opt => opt.trim()) : undefined,
        required: newQuestion.required
      }]
    }));
    
    setNewQuestion({
      question: '',
      type: 'text',
      options: [''],
      required: true
    });
  };

  const removeQuestion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      questionnaire: prev.questionnaire.filter((_, i) => i !== index)
    }));
  };

  const addOption = () => {
    setNewQuestion(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const updateOption = (index: number, value: string) => {
    setNewQuestion(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  };

  const removeOption = (index: number) => {
    setNewQuestion(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-xl font-semibold mb-2">Set Membership Rules</h3>
        <p className="text-muted-foreground">
          Choose how people can join your community
        </p>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Membership Type</Label>
        <RadioGroup
          value={formData.membershipType}
          onValueChange={(value: any) => setFormData(prev => ({ ...prev, membershipType: value }))}
          className="space-y-3"
        >
          {membershipOptions.map(option => {
            const IconComponent = option.icon;
            return (
              <div key={option.value} className="flex items-center space-x-3">
                <RadioGroupItem value={option.value} id={option.value} />
                <Label 
                  htmlFor={option.value} 
                  className="flex items-center space-x-3 cursor-pointer flex-1 p-3 rounded-lg border hover:bg-muted/50"
                >
                  <IconComponent size={20} className="text-muted-foreground" />
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-sm text-muted-foreground">{option.description}</div>
                  </div>
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      </div>

      {formData.membershipType === 'application' && (
        <div className="space-y-6">
          <div className="border-t pt-6">
            <h4 className="text-lg font-medium mb-4">Application Questionnaire</h4>
            
            {/* Existing Questions */}
            {formData.questionnaire.length > 0 && (
              <div className="space-y-3 mb-6">
                {formData.questionnaire.map((q, index) => (
                  <Card key={index}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{q.question}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {q.type.replace('_', ' ')} • {q.required ? 'Required' : 'Optional'}
                          </p>
                          {q.options && (
                            <div className="mt-2 text-sm text-muted-foreground">
                              Options: {q.options.join(', ')}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(index)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Add New Question */}
            {formData.questionnaire.length < 10 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Question</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="question-text">Question</Label>
                    <Textarea
                      id="question-text"
                      placeholder="Enter your question..."
                      value={newQuestion.question}
                      onChange={(e) => setNewQuestion(prev => ({ ...prev, question: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Question Type</Label>
                      <Select
                        value={newQuestion.type}
                        onValueChange={(value: any) => setNewQuestion(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text Answer</SelectItem>
                          <SelectItem value="number">Number</SelectItem>
                          <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {newQuestion.type === 'multiple_choice' && (
                    <div>
                      <Label>Answer Options</Label>
                      <div className="space-y-2 mt-1">
                        {newQuestion.options.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input
                              placeholder={`Option ${index + 1}`}
                              value={option}
                              onChange={(e) => updateOption(index, e.target.value)}
                            />
                            {newQuestion.options.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeOption(index)}
                              >
                                <Trash2 size={16} />
                              </Button>
                            )}
                          </div>
                        ))}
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
                      </div>
                    </div>
                  )}

                  <Button
                    type="button"
                    onClick={addQuestion}
                    disabled={!newQuestion.question.trim()}
                    className="w-full"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Question
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Passing Score */}
            {formData.questionnaire.length > 0 && (
              <div className="mt-6">
                <Label htmlFor="passing-score">Passing Score (%)</Label>
                <Input
                  id="passing-score"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.passingScore}
                  onChange={(e) => setFormData(prev => ({ ...prev, passingScore: parseInt(e.target.value) || 70 }))}
                  className="mt-1 w-32"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Minimum score required to join the community
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityMembershipRules;

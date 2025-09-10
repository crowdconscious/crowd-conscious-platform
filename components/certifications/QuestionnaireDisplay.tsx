
import React from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2 } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Questionnaire } from '@/hooks/useQuestionnaire';

interface QuestionnaireDisplayProps {
  questionnaire: Questionnaire | null;
  isLoading: boolean;
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, optionId: string) => void;
  isMobile: boolean;
}

const QuestionnaireDisplay: React.FC<QuestionnaireDisplayProps> = ({
  questionnaire,
  isLoading,
  answers,
  onAnswerChange,
  isMobile,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Loading questionnaire...</span>
      </div>
    );
  }

  if (!questionnaire || questionnaire.certification_questions.length === 0) {
    return null;
  }

  return (
    <ScrollArea className={cn("w-full rounded-md border bg-gray-50 dark:bg-gray-800", isMobile ? "h-[40vh]" : "h-72")}>
      <div className="p-4 pr-6 space-y-6">
        <h3 className="text-lg font-medium text-gray-800">{questionnaire.title}</h3>
        {questionnaire.certification_questions.map((q, index) => (
            <div key={q.id} className="space-y-3">
                <p className="font-medium text-gray-700">{index + 1}. {q.question_text}</p>
                <RadioGroup
                    value={answers[q.id]}
                    onValueChange={(value) => onAnswerChange(q.id, value)}
                    className="space-y-2"
                >
                    {q.certification_question_options.map(o => (
                        <div key={o.id} className="flex items-center space-x-2">
                            <RadioGroupItem value={o.id} id={`${q.id}-${o.id}`} />
                            <Label htmlFor={`${q.id}-${o.id}`} className="font-normal text-gray-600">{o.option_text}</Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>
        ))}
      </div>
      <ScrollBar />
    </ScrollArea>
  );
};

export default QuestionnaireDisplay;

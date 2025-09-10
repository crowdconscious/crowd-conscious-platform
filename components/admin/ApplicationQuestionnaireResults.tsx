
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Star } from 'lucide-react';

// Define types based on expected query result
type Answer = {
  id: string;
  certification_questions: {
    question_text: string;
  } | null;
  certification_question_options: {
    option_text: string;
    value: number | null;
  } | null;
};

interface ApplicationQuestionnaireResultsProps {
  answers: Answer[];
  score: number | null;
}

const ApplicationQuestionnaireResults: React.FC<ApplicationQuestionnaireResultsProps> = ({ answers, score }) => {
  if (!answers || answers.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-gray-700 pt-4">
      <Card className="bg-gray-700/50 border-gray-600">
        <CardHeader>
          <CardTitle className="text-lg text-white flex justify-between items-center">
            <span className="flex items-center">
                <Star className="w-5 h-5 mr-2 text-yellow-400" />
                Questionnaire Results
            </span>
            {score !== null && (
              <span className="text-2xl font-bold text-blue-400">{score} pts</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {answers.map((answer, index) => (
            <div key={answer.id} className="p-3 bg-gray-800/60 rounded-lg">
              <p className="font-medium text-gray-300 mb-1">{index + 1}. {answer.certification_questions?.question_text || 'Question not found'}</p>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                <p className="text-gray-200">{answer.certification_question_options?.option_text || 'Answer not found'}</p>
                {answer.certification_question_options?.value !== null && typeof answer.certification_question_options?.value !== 'undefined' && (
                  <span className="ml-auto text-sm font-semibold text-blue-300">
                    ({answer.certification_question_options.value} pts)
                  </span>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default ApplicationQuestionnaireResults;

import React from 'react';
import { UseFormReturn, useFieldArray } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Trash2 } from 'lucide-react';
import { QuestionnaireFormData } from '@/hooks/useQuestionnaire';
import OptionsManager from './OptionsManager';

interface QuestionnaireFormProps {
    form: UseFormReturn<QuestionnaireFormData>;
    onSubmit: (data: QuestionnaireFormData) => void;
    onClose: () => void;
    isSaving: boolean;
}

const QuestionnaireForm: React.FC<QuestionnaireFormProps> = ({ form, onSubmit, onClose, isSaving }) => {
    const { fields: questions, append: appendQuestion, remove: removeQuestion } = useFieldArray({
        control: form.control,
        name: "certification_questions",
    });
    
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-2">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-lg font-semibold">Questionnaire Title</FormLabel>
                            <FormControl>
                                <Input {...field} className="bg-gray-700 border-gray-600 text-white" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                <div className="space-y-4">
                    {questions.map((question, qIndex) => (
                        <div key={question.id} className="p-4 border border-gray-700 rounded-lg space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-md font-semibold text-gray-300">Question {qIndex + 1}</h3>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeQuestion(qIndex)}>
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                            </div>
                            <FormField
                                control={form.control}
                                name={`certification_questions.${qIndex}.question_text`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Question Text</FormLabel>
                                        <FormControl>
                                            <Textarea {...field} className="bg-gray-700 border-gray-600 text-white" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <FormField
                                    control={form.control}
                                    name={`certification_questions.${qIndex}.weight`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Weight (1-10)</FormLabel>
                                            <FormControl>
                                                <Input type="number" min={1} max={10} {...field} className="bg-gray-700 border-gray-600 text-white" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <OptionsManager control={form.control} qIndex={qIndex} />
                        </div>
                    ))}
                </div>

                {questions.length < 10 && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => appendQuestion({ question_text: '', weight: 1, certification_question_options: [{ option_text: '', value: null}] })}
                        className="border-gray-600 hover:bg-gray-700 w-full"
                    >
                        <Plus className="mr-2 h-4 w-4" /> Add Question
                    </Button>
                )}

                <DialogFooter>
                    <Button variant="outline" type="button" onClick={onClose} className="border-gray-600 hover:bg-gray-700">Close</Button>
                    <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </form>
        </Form>
    );
}

export default QuestionnaireForm;


import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { Trash2, Plus } from 'lucide-react';

interface OptionsManagerProps {
    control: any;
    qIndex: number;
}

const OptionsManager: React.FC<OptionsManagerProps> = ({ control, qIndex }) => {
    const { fields: options, append: appendOption, remove: removeOption } = useFieldArray({
        control,
        name: `certification_questions.${qIndex}.certification_question_options`,
    });

    return (
        <div className="space-y-2 pl-4 border-l-2 border-gray-600">
            <h4 className="font-semibold text-gray-400">Options</h4>
            {options.map((option, oIndex) => (
                 <div key={option.id} className="flex items-start space-x-2">
                     <FormField
                        control={control}
                        name={`certification_questions.${qIndex}.certification_question_options.${oIndex}.option_text`}
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormControl>
                                    <Input {...field} placeholder={`Option ${oIndex + 1}`} className="bg-gray-600 border-gray-500 text-white"/>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name={`certification_questions.${qIndex}.certification_question_options.${oIndex}.value`}
                        render={({ field }) => (
                            <FormItem className="w-24">
                                <FormControl>
                                    <Input
                                        {...field}
                                        type="number"
                                        placeholder="Value"
                                        className="bg-gray-600 border-gray-500 text-white text-center"
                                        value={field.value ?? ''}
                                        onChange={e => field.onChange(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {options.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeOption(oIndex)} className="mt-2">
                            <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                    )}
                 </div>
            ))}
            {options.length < 5 && (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => appendOption({ option_text: '', value: null })}
                    className="text-green-400 hover:bg-gray-700"
                >
                    <Plus className="mr-2 h-4 w-4" /> Add Option
                </Button>
            )}
        </div>
    );
};

export default OptionsManager;

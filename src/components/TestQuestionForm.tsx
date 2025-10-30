
import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Plus } from 'lucide-react';
import { TestQuestionData, TestQuestion } from '@/hooks/useTestQuestions';
import AIQuestionGenerator from './AIQuestionGenerator';
import { RecruiterSidebar } from '@/components/RecruiterSidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useAllJobs } from '@/hooks/useAllJobs';

interface TestQuestionFormProps {
  onSubmit: (data: Omit<TestQuestionData, 'id'>) => void;
  initialData?: TestQuestionData;
  isLoading?: boolean;
  job_id?: string; // Optional job_id prop
}

const TestQuestionForm: React.FC<TestQuestionFormProps> = ({
  onSubmit,
  initialData,
  isLoading = false,
  job_id: propJobId,
}) => {
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<Omit<TestQuestionData, 'id'>>({
    defaultValues: initialData || {
      job_id: propJobId || '',
      title: '',
      description: '',
      test_type: 'mcq',
      questions: [],
      start_date: '',
      end_date: '',
      duration_minutes: 60,
      max_attempts: 1,
      passing_score: 60,
      is_active: true,
    },
  });

  const { data: jobs = [], isLoading: jobsLoading } = useAllJobs();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });

  const testType = watch('test_type');

  const addQuestion = () => {
    let newQuestion: TestQuestion;
    if (testType === 'mcq') {
      newQuestion = { question: '', options: ['', '', '', ''], correct_answer: 0, points: 1 };
    } else if (testType === 'coding') {
      newQuestion = { question: '', correct_answer: '', sample_input: '', sample_output: '', starter_code: '', points: 1 };
    } else {
      newQuestion = { question: '', correct_answer: '', points: 1 };
    }
    append(newQuestion);
  };

  const handleAIQuestionsGenerated = (generatedQuestions: TestQuestion[]) => {
    // Add generated questions to the form
    generatedQuestions.forEach(question => {
      append(question);
    });
  };

  return (
    <form onSubmit={handleSubmit((data) => {
      if (!propJobId && !data.job_id) return; // Prevent submit if no job selected
      onSubmit({ ...data, job_id: propJobId || data.job_id });
    })}>
      <Card>
        <CardHeader>
          <CardTitle>Assignment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Job Selection Dropdown */}
          {!propJobId && (
            <div>
              <Label htmlFor="job_id">Select Job Post</Label>
              <Select
                value={watch('job_id')}
                onValueChange={value => setValue('job_id', value)}
                disabled={jobsLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select job post" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job: any) => (
                    <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.job_id && <p className="text-red-500 text-sm mt-1">Job post is required</p>}
            </div>
          )}

          <div>
            <Label htmlFor="title">Assignment Title</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="Enter assignment title"
            />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter assignment description (optional)"
            />
          </div>

          <div>
            <Label htmlFor="test_type">Assignment Type</Label>
            <Select onValueChange={(value) => setValue('test_type', value as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Select assignment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aptitude">Aptitude</SelectItem>
                <SelectItem value="mcq">Multiple Choice Questions</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="coding">Coding</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="datetime-local"
                {...register('start_date', { required: 'Start date is required' })}
              />
              {errors.start_date && <p className="text-red-500 text-sm mt-1">{errors.start_date.message}</p>}
            </div>

            <div>
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                type="datetime-local"
                {...register('end_date', { required: 'End date is required' })}
              />
              {errors.end_date && <p className="text-red-500 text-sm mt-1">{errors.end_date.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="duration_minutes">Duration (minutes)</Label>
              <Input
                id="duration_minutes"
                type="number"
                {...register('duration_minutes', { required: 'Duration is required', min: 1 })}
              />
            </div>

            <div>
              <Label htmlFor="max_attempts">Max Attempts</Label>
              <Input
                id="max_attempts"
                type="number"
                {...register('max_attempts', { required: 'Max attempts is required', min: 1 })}
              />
            </div>

            <div>
              <Label htmlFor="passing_score">Passing Score (%)</Label>
              <Input
                id="passing_score"
                type="number"
                {...register('passing_score', { required: 'Passing score is required', min: 0, max: 100 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Question Generator */}
      <AIQuestionGenerator 
        onQuestionsGenerated={handleAIQuestionsGenerated}
        testType={testType}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Questions</CardTitle>
          <Button type="button" onClick={addQuestion} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field, index) => (
            <Card key={field.id} className="p-4">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium">Question {index + 1}</h4>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div>
                <Label>Question</Label>
                <Textarea
                  {...register(`questions.${index}.question`, { required: 'Question is required' })}
                  placeholder="Enter your question"
                />
              </div>

              {testType === 'mcq' && (
                <>
                  <div className="space-y-2">
                    <Label>Options</Label>
                    {[0, 1, 2, 3].map((optionIndex) => (
                      <Input
                        key={optionIndex}
                        {...register(`questions.${index}.options.${optionIndex}`, { required: 'Option is required' })}
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                    ))}
                  </div>

                  <div>
                    <Label>Correct Answer (Option Number)</Label>
                    <Select onValueChange={(value) => setValue(`questions.${index}.correct_answer`, parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Option 1</SelectItem>
                        <SelectItem value="1">Option 2</SelectItem>
                        <SelectItem value="2">Option 3</SelectItem>
                        <SelectItem value="3">Option 4</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {testType === 'coding' && (
                <>
                  <div>
                    <Label>Sample Input</Label>
                    <Textarea
                      {...register(`questions.${index}.sample_input` as const, { required: 'Sample input is required' })}
                      placeholder="Enter sample input for the coding question"
                    />
                  </div>
                  <div>
                    <Label>Sample Output</Label>
                    <Textarea
                      {...register(`questions.${index}.sample_output` as const, { required: 'Sample output is required' })}
                      placeholder="Enter sample output for the coding question"
                    />
                  </div>
                  <div>
                    <Label>Starter Code (Optional)</Label>
                    <Textarea
                      {...register(`questions.${index}.starter_code` as const)}
                      placeholder="Provide starter code for the candidate (optional)"
                    />
                  </div>
                  <div>
                    <Label>Correct Answer (Reference Solution)</Label>
                    <Textarea
                      {...register(`questions.${index}.correct_answer`, { required: 'Reference solution is required' })}
                      placeholder="Enter the correct/reference solution code"
                    />
                  </div>
                </>
              )}

              {testType !== 'mcq' && testType !== 'coding' && (
                <div>
                  <Label>Correct Answer</Label>
                  <Textarea
                    {...register(`questions.${index}.correct_answer`, { required: 'Correct answer is required' })}
                    placeholder="Enter the correct answer"
                  />
                </div>
              )}

              <div>
                <Label>Points</Label>
                <Input
                  type="number"
                  {...register(`questions.${index}.points`, { required: 'Points is required', min: 1 })}
                  placeholder="Points for this question"
                />
              </div>

              <div>
                <Label>Explanation (Optional)</Label>
                <Textarea
                  {...register(`questions.${index}.explanation`)}
                  placeholder="Explain the correct answer"
                />
              </div>
            </Card>
          ))}
        </CardContent>
      </Card>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : initialData ? 'Update Assignment' : 'Create Assignment'}
      </Button>
    </form>
  );
};

export default TestQuestionForm;

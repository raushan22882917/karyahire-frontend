
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface TestQuestion {
  question: string;
  options?: string[];
  correct_answer: string | number;
  points: number;
  explanation?: string;
  // Coding question fields
  sample_input?: string;
  sample_output?: string;
  starter_code?: string;
}

export interface TestQuestionData {
  id?: string;
  job_id: string; // Added job_id to associate test with a job
  title: string;
  description?: string;
  test_type: 'aptitude' | 'mcq' | 'technical' | 'coding';
  questions: TestQuestion[];
  start_date: string;
  end_date: string;
  duration_minutes: number;
  max_attempts: number;
  passing_score: number;
  is_active: boolean;
}

export const useTestQuestions = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: testQuestions = [], isLoading } = useQuery({
    queryKey: ['recruiter-test-questions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const createTestMutation = useMutation({
    mutationFn: async (testData: Omit<TestQuestionData, 'id'>) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .insert({
          job_id: testData.job_id, // Add job_id to insert
          title: testData.title,
          description: testData.description,
          test_type: testData.test_type,
          questions: testData.questions as any, // Cast to Json type
          start_date: testData.start_date,
          end_date: testData.end_date,
          duration_minutes: testData.duration_minutes,
          max_attempts: testData.max_attempts,
          passing_score: testData.passing_score,
          is_active: testData.is_active,
          recruiter_id: user.user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruiter-test-questions'] });
      toast({
        title: "Success",
        description: "Test created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create test",
        variant: "destructive",
      });
    },
  });

  const updateTestMutation = useMutation({
    mutationFn: async ({ id, ...testData }: TestQuestionData) => {
      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .update({
          job_id: testData.job_id, // Add job_id to update
          title: testData.title,
          description: testData.description,
          test_type: testData.test_type,
          questions: testData.questions as any, // Cast to Json type
          start_date: testData.start_date,
          end_date: testData.end_date,
          duration_minutes: testData.duration_minutes,
          max_attempts: testData.max_attempts,
          passing_score: testData.passing_score,
          is_active: testData.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruiter-test-questions'] });
      toast({
        title: "Success",
        description: "Test updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update test",
        variant: "destructive",
      });
    },
  });

  const deleteTestMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('recruiter_test_questions')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruiter-test-questions'] });
      toast({
        title: "Success",
        description: "Test deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete test",
        variant: "destructive",
      });
    },
  });

  return {
    testQuestions,
    isLoading,
    createTest: createTestMutation.mutate,
    updateTest: updateTestMutation.mutate,
    deleteTest: deleteTestMutation.mutate,
    isCreating: createTestMutation.isPending,
    isUpdating: updateTestMutation.isPending,
    isDeleting: deleteTestMutation.isPending,
  };
};

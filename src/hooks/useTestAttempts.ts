
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface TestAttempt {
  id: string;
  test_id: string;
  candidate_id: string;
  started_at: string;
  completed_at?: string;
  score?: number;
  total_points?: number;
  earned_points?: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  time_taken_minutes?: number;
  created_at: string;
  updated_at: string;
}

export interface TestAnswer {
  id?: string;
  attempt_id: string;
  question_index: number;
  question_text: string;
  candidate_answer?: string;
  correct_answer: string;
  is_correct?: boolean;
  points_earned?: number;
  points_possible?: number;
  answered_at?: string;
}

export const useTestAttempts = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: attempts = [], isLoading } = useQuery({
    queryKey: ['test-attempts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('test_attempts')
        .select(`
          *,
          recruiter_test_questions (
            title,
            test_type,
            duration_minutes,
            passing_score
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const startTestMutation = useMutation({
    mutationFn: async (testId: string) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('test_attempts')
        .insert({
          test_id: testId,
          candidate_id: user.user.id,
          status: 'in_progress',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['test-attempts'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start test",
        variant: "destructive",
      });
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (answer: TestAnswer) => {
      const { data, error } = await supabase
        .from('test_answers')
        .upsert({
          attempt_id: answer.attempt_id,
          question_index: answer.question_index,
          question_text: answer.question_text,
          candidate_answer: answer.candidate_answer,
          correct_answer: answer.correct_answer,
          points_possible: answer.points_possible || 1,
        });

      if (error) throw error;
      return data;
    },
  });

  const completeTestMutation = useMutation({
    mutationFn: async ({ attemptId, answers }: { attemptId: string, answers: TestAnswer[] }) => {
      // Calculate score
      let earnedPoints = 0;
      let totalPoints = 0;

      const processedAnswers = answers.map(answer => {
        const points = answer.points_possible || 1;
        totalPoints += points;
        
        let isCorrect = false;
        if (typeof answer.correct_answer === 'number') {
          // MCQ - compare indices
          isCorrect = parseInt(answer.candidate_answer || '-1') === answer.correct_answer;
        } else {
          // Text answer - simple comparison (could be enhanced with fuzzy matching)
          isCorrect = answer.candidate_answer?.toLowerCase().trim() === 
                     answer.correct_answer.toLowerCase().trim();
        }
        
        if (isCorrect) {
          earnedPoints += points;
        }

        return {
          ...answer,
          is_correct: isCorrect,
          points_earned: isCorrect ? points : 0,
        };
      });

      const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
      const timeTaken = Math.floor((new Date().getTime() - new Date(attempts.find(a => a.id === attemptId)?.started_at || '').getTime()) / (1000 * 60));

      // Update answers with scores
      for (const answer of processedAnswers) {
        await supabase
          .from('test_answers')
          .upsert({
            attempt_id: answer.attempt_id,
            question_index: answer.question_index,
            question_text: answer.question_text,
            candidate_answer: answer.candidate_answer,
            correct_answer: answer.correct_answer,
            is_correct: answer.is_correct,
            points_earned: answer.points_earned,
            points_possible: answer.points_possible,
          });
      }

      // Update attempt
      const { data, error } = await supabase
        .from('test_attempts')
        .update({
          completed_at: new Date().toISOString(),
          status: 'completed',
          score: score,
          total_points: totalPoints,
          earned_points: earnedPoints,
          time_taken_minutes: timeTaken,
          updated_at: new Date().toISOString(),
        })
        .eq('id', attemptId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['test-attempts'] });
      toast({
        title: "Success",
        description: "Test completed successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to complete test",
        variant: "destructive",
      });
    },
  });

  return {
    attempts,
    isLoading,
    startTest: startTestMutation.mutate,
    submitAnswer: submitAnswerMutation.mutate,
    completeTest: completeTestMutation.mutate,
    isStarting: startTestMutation.isPending,
    isSubmitting: submitAnswerMutation.isPending,
    isCompleting: completeTestMutation.isPending,
  };
};

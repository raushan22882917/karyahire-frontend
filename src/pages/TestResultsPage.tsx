
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import TestResults from '@/components/TestResults';

const TestResultsPage = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const { data: attempt, isLoading } = useQuery({
    queryKey: ['test-attempt', attemptId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('test_attempts')
        .select(`
          *,
          recruiter_test_questions (
            title,
            test_type,
            passing_score
          )
        `)
        .eq('id', attemptId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!attemptId,
  });

  const { data: answers } = useQuery({
    queryKey: ['test-answers', attemptId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('test_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .order('question_index');

      if (error) throw error;
      return data;
    },
    enabled: !!attemptId,
  });

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading results...</div>;
  }

  if (!attempt) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Results Not Found</h2>
            <p className="text-gray-600 mb-4">The test results you're looking for don't exist or you don't have access to them.</p>
            <Button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <TestResults attempt={attempt} answers={answers || []} />;
};

export default TestResultsPage;

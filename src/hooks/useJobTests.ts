import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface JobTest {
  id: string;
  title: string;
  description: string | null;
  test_type: 'aptitude' | 'mcq' | 'technical';
  questions: any[];
  start_date: string;
  end_date: string;
  duration_minutes: number;
  max_attempts: number;
  passing_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  recruiter_id: string;
  job_id: string | null;
}

export interface JobTestWithAssessment extends JobTest {
  assessment_status: string;
  assessment_sent_at: string | null;
}

export const useJobTests = (jobId?: string) => {
  const { user } = useAuth();

  return useQuery<JobTest[]>({
    queryKey: ['job-tests', jobId],
    queryFn: async () => {
      if (!jobId) return [];
      
      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .select('*')
        .eq('job_id', jobId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!jobId,
  });
};

export const useJobTestsWithAssessmentStatus = (jobId?: string) => {
  const { user } = useAuth();

  return useQuery<JobTestWithAssessment[]>({
    queryKey: ['job-tests-with-assessment', jobId, user?.id],
    queryFn: async () => {
      if (!jobId || !user?.id) return [];
      
      // Get tests for the job
      const { data: tests, error: testsError } = await supabase
        .from('recruiter_test_questions')
        .select('*')
        .eq('job_id', jobId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (testsError) throw testsError;
      if (!tests) return [];

      // Get assessment status for each test
      const testsWithAssessment = await Promise.all(
        tests.map(async (test) => {
          const { data: assessment, error: assessmentError } = await supabase
            .from('assessment_sends')
            .select('*')
            .eq('test_id', test.id)
            .eq('user_id', user.id)
            .eq('job_id', jobId)
            .single();

          if (assessmentError && assessmentError.code !== 'PGRST116') {
            // PGRST116 is "no rows returned" which is expected
            console.error('Error fetching assessment:', assessmentError);
          }

          return {
            ...test,
            assessment_status: assessment?.send_status || 'not_sent',
            assessment_sent_at: assessment?.sent_at || null,
          };
        })
      );

      return testsWithAssessment;
    },
    enabled: !!jobId && !!user?.id,
  });
};

export const useAllJobTestsForUser = () => {
  const { user } = useAuth();

  return useQuery<JobTestWithAssessment[]>({
    queryKey: ['all-job-tests-for-user', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      // Get all assessment sends for the user
      const { data: assessments, error: assessmentsError } = await supabase
        .from('assessment_sends')
        .select(`
          *,
          recruiter_test_questions (
            id,
            title,
            description,
            test_type,
            questions,
            start_date,
            end_date,
            duration_minutes,
            max_attempts,
            passing_score,
            is_active,
            created_at,
            updated_at,
            recruiter_id,
            job_id
          )
        `)
        .eq('user_id', user.id)
        .order('sent_at', { ascending: false });

      if (assessmentsError) throw assessmentsError;
      if (!assessments) return [];

      // Transform the data to match our interface
      const testsWithAssessment = assessments
        .filter(assessment => assessment.recruiter_test_questions)
        .map(assessment => ({
          ...assessment.recruiter_test_questions,
          assessment_status: assessment.send_status,
          assessment_sent_at: assessment.sent_at,
        }));

      return testsWithAssessment;
    },
    enabled: !!user?.id,
  });
};

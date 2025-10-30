import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface AssessmentSend {
  id: string;
  test_id: string;
  user_id: string;
  job_id: string;
  send_status: string;
  sent_at: string;
}

export const useAssessmentSends = () => {
  const { user } = useAuth();

  return useQuery<AssessmentSend[]>({
    queryKey: ['assessment-sends', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('assessment_sends')
        .select('*')
        .eq('user_id', user.id)
        .order('sent_at', { ascending: false });
      if (error) throw error;
      return data as AssessmentSend[];
    },
    enabled: !!user?.id,
  });
};

// Hook to get assessment sends for a specific job and test
export const useJobAssessmentSends = (jobId: string, testId: string) => {
  return useQuery<AssessmentSend[]>({
    queryKey: ['job-assessment-sends', jobId, testId],
    queryFn: async () => {
      if (!jobId || !testId) return [];
      const { data, error } = await supabase
        .from('assessment_sends')
        .select('*')
        .eq('job_id', jobId)
        .eq('test_id', testId)
        .order('sent_at', { ascending: false });
      if (error) throw error;
      return data as AssessmentSend[];
    },
    enabled: !!jobId && !!testId,
  });
};

// Function to get assessment send status for a specific user
export const getAssessmentSendStatus = (assessmentSends: AssessmentSend[], userId: string): string => {
  const assessment = assessmentSends.find(send => send.user_id === userId);
  return assessment?.send_status || 'not_sent';
}; 
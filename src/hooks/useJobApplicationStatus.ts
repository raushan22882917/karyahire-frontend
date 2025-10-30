import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface UseJobApplicationStatusProps {
  jobId: string;
  jobCategory?: 'jobs' | 'internship' | 'remote';
}

export const useJobApplicationStatus = ({ jobId, jobCategory = 'jobs' }: UseJobApplicationStatusProps) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['application-status', jobId, jobCategory, user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      // Determine which table to check based on job category
      let tableName: string;
      let idColumn: string;

      switch (jobCategory) {
        case 'internship':
          tableName = 'internship_applications';
          idColumn = 'internship_id';
          break;
        case 'remote':
          tableName = 'remote_applications';
          idColumn = 'remote_id';
          break;
        default:
          // For jobs - use the main applications table
          tableName = 'applications';
          idColumn = 'job_id';
          break;
      }

      const { data, error } = await supabase
        .from(tableName)
        .select('id')
        .eq('user_id', user.id)
        .eq(idColumn, jobId);

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // data is an array; check if any application exists
      return Array.isArray(data) ? data.length > 0 : !!data;
    },
    enabled: !!user?.id && !!jobId,
  });
};
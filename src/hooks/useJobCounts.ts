import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useJobCounts = () => {
  return useQuery({
    queryKey: ['job-counts'],
    queryFn: async () => {
      // Get counts from different tables
      const [jobsCount, internshipsCount, remoteCount] = await Promise.all([
        // Regular jobs count
        supabase
          .from('jobs')
          .select('id', { count: 'exact', head: true })
          .eq('is_active', true),
        
        // Internships count
        supabase
          .from('internship')
          .select('id', { count: 'exact', head: true })
          .eq('is_active', true),
        
        // Remote jobs count
        supabase
          .from('remote')
          .select('id', { count: 'exact', head: true })
          .eq('is_active', true),
      ]);



      return {
        jobs: jobsCount.count || 0,
        internships: internshipsCount.count || 0,
        remote: remoteCount.count || 0,

      };
    },
  });
}; 
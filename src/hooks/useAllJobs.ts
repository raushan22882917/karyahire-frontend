
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import { BaseJob } from '@/types/job';

export interface JobWithCategory extends BaseJob {
  category: 'jobs' | 'internship' | 'remote';
  companies?: {
    id: string;
    name: string;
    logo_url: string | null;
  } | null;
}

export const useAllJobs = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['all-jobs', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      // Fetch from jobs table
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies(id, name, logo_url)
        `)
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;

      // Fetch from internship table
      const { data: internships, error: internshipsError } = await supabase
        .from('internship')
        .select(`
          *,
          companies(id, name, logo_url)
        `)
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false });

      if (internshipsError) throw internshipsError;

      // Fetch from remote table
      const { data: remoteJobs, error: remoteError } = await supabase
        .from('remote')
        .select(`
          *,
          companies(id, name, logo_url)
        `)
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false });

      if (remoteError) throw remoteError;

      // Combine all jobs with category labels
      const allJobs: JobWithCategory[] = [
        ...(jobs || []).map(job => ({ ...job, category: 'jobs' as const })),
        ...(internships || []).map(job => ({ ...job, category: 'internship' as const })),
        ...(remoteJobs || []).map(job => ({ ...job, category: 'remote' as const }))
      ];

      return allJobs.sort((a, b) => 
        new Date(b.created_at || b.posted_date || 0).getTime() - new Date(a.created_at || a.posted_date || 0).getTime()
      );
    },
    enabled: !!user?.id,
  });
};

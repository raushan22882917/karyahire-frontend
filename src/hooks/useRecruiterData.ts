
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useRecruiterJobs = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['recruiter-jobs', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          companies(name, logo_url)
        `)
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
};

export const useRecruiterApplications = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['recruiter-applications', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      // Get all job IDs for the recruiter from different tables
      const [jobsData, internshipsData, remoteData] = await Promise.all([
        supabase.from('jobs').select('id, title, position').eq('recruiter_id', user.id),
        supabase.from('internship').select('id, title, position').eq('recruiter_id', user.id),
        supabase.from('remote').select('id, title, position').eq('recruiter_id', user.id)
      ]);

      const jobs = jobsData.data || [];
      const internships = internshipsData.data || [];
      const remote = remoteData.data || [];

      // Get applications for all job types
      const [jobsApplications, internshipApplications, remoteApplications] = await Promise.all([
        // Applications for regular jobs
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'jobs')
          .in('job_id', jobs.map(j => j.id)),
        // Applications for internships
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'internship')
          .in('job_id', internships.map(j => j.id)),
        // Applications for remote jobs
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'remote')
          .in('job_id', remote.map(j => j.id))
      ]);

      // Combine all applications with their job data
      const allApplications = [
        ...(jobsApplications.data || []).map(app => ({
          ...app,
          jobs: {
            id: jobs.find(j => j.id === app.job_id)?.id,
            title: jobs.find(j => j.id === app.job_id)?.title,
            position: jobs.find(j => j.id === app.job_id)?.position,
            recruiter_id: user.id
          }
        })),
        ...(internshipApplications.data || []).map(app => ({
          ...app,
          jobs: {
            id: internships.find(j => j.id === app.job_id)?.id,
            title: internships.find(j => j.id === app.job_id)?.title,
            position: internships.find(j => j.id === app.job_id)?.position,
            recruiter_id: user.id
          }
        })),
        ...(remoteApplications.data || []).map(app => ({
          ...app,
          jobs: {
            id: remote.find(j => j.id === app.job_id)?.id,
            title: remote.find(j => j.id === app.job_id)?.title,
            position: remote.find(j => j.id === app.job_id)?.position,
            recruiter_id: user.id
          }
        }))
      ];

      // Get profiles for these applications
      const userIds = allApplications.map(app => app.user_id).filter(Boolean);
      
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      // Combine applications with profiles
      return allApplications.map(app => ({
        ...app,
        profiles: profiles?.find(profile => profile.id === app.user_id) || null
      }));
    },
    enabled: !!user?.id,
  });
};

export const useRecruiterStats = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['recruiter-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      // Get jobs count
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id, is_active')
        .eq('recruiter_id', user.id);

      if (jobsError) throw jobsError;

      // Get internships count
      const { data: internships, error: internshipsError } = await supabase
        .from('internship')
        .select('id, is_active')
        .eq('recruiter_id', user.id);

      if (internshipsError) throw internshipsError;

      // Get remote jobs count
      const { data: remoteJobs, error: remoteError } = await supabase
        .from('remote')
        .select('id, is_active')
        .eq('recruiter_id', user.id);

      if (remoteError) throw remoteError;

      // Get applications count for recruiter's jobs by fetching them separately
      const [jobsApplications, internshipApplications, remoteApplications] = await Promise.all([
        // Applications for regular jobs
        supabase
          .from('applications')
          .select('id, status')
          .eq('job_category', 'jobs')
          .in('job_id', jobs.map(j => j.id)),
        // Applications for internships
        supabase
          .from('applications')
          .select('id, status')
          .eq('job_category', 'internship')
          .in('job_id', internships.map(j => j.id)),
        // Applications for remote jobs
        supabase
          .from('applications')
          .select('id, status')
          .eq('job_category', 'remote')
          .in('job_id', remoteJobs.map(j => j.id))
      ]);

      // Combine all applications
      const allApplications = [
        ...(jobsApplications.data || []),
        ...(internshipApplications.data || []),
        ...(remoteApplications.data || [])
      ];

      const totalJobs = jobs.length + internships.length + remoteJobs.length;
      const activeJobs = jobs.filter(job => job.is_active).length + 
                        internships.filter(job => job.is_active).length + 
                        remoteJobs.filter(job => job.is_active).length;
      const totalApplications = allApplications.length;
      const pendingApplications = allApplications.filter(app => app.status === 'pending').length;
      const reviewedApplications = allApplications.filter(app => app.status === 'reviewed').length;
      const interviewApplications = allApplications.filter(app => app.status === 'interview').length;

      return {
        totalJobs,
        activeJobs,
        totalApplications,
        pendingApplications,
        reviewedApplications,
        interviewApplications,
      };
    },
    enabled: !!user?.id,
  });
};

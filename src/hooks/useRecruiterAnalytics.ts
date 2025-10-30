
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useRecruiterAnalytics = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['recruiter-analytics', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      // Get jobs counts from all tables
      const [jobsData, internshipsData, remoteData] = await Promise.all([
        supabase.from('jobs').select('id, is_active, posted_date').eq('recruiter_id', user.id),
        supabase.from('internship').select('id, is_active, posted_date').eq('recruiter_id', user.id),
        supabase.from('remote').select('id, is_active, posted_date').eq('recruiter_id', user.id)
      ]);

      const jobs = jobsData.data || [];
      const internships = internshipsData.data || [];
      const remote = remoteData.data || [];

      // Get applications for all job types by fetching them separately
      const [jobsApplications, internshipApplications, remoteApplications] = await Promise.all([
        // Applications for regular jobs
        supabase
          .from('applications')
          .select('id, status, applied_at')
          .eq('job_category', 'jobs')
          .in('job_id', jobs.map(j => j.id)),
        // Applications for internships
        supabase
          .from('applications')
          .select('id, status, applied_at')
          .eq('job_category', 'internship')
          .in('job_id', internships.map(j => j.id)),
        // Applications for remote jobs
        supabase
          .from('applications')
          .select('id, status, applied_at')
          .eq('job_category', 'remote')
          .in('job_id', remote.map(j => j.id))
      ]);

      // Combine all applications
      const allApplications = [
        ...(jobsApplications.data || []),
        ...(internshipApplications.data || []),
        ...(remoteApplications.data || [])
      ];

      const totalJobs = jobs.length + internships.length + remote.length;
      const activeJobs = jobs.filter(j => j.is_active).length + 
                        internships.filter(j => j.is_active).length + 
                        remote.filter(j => j.is_active).length;
      
      const totalApplications = allApplications.length;
      const pendingApplications = allApplications.filter(app => app.status === 'pending').length;
      const reviewedApplications = allApplications.filter(app => app.status === 'reviewed').length;
      const interviewApplications = allApplications.filter(app => app.status === 'interview').length;
      const hiredApplications = allApplications.filter(app => app.status === 'hired').length;

      // Calculate monthly data for charts
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return {
          month: date.toLocaleString('default', { month: 'short' }),
          monthYear: date.toISOString().slice(0, 7) // YYYY-MM format
        };
      }).reverse();

      const monthlyStats = last6Months.map(({ month, monthYear }) => {
        const monthlyJobs = [...jobs, ...internships, ...remote].filter(job => 
          job.posted_date?.startsWith(monthYear)
        ).length;
        
        const monthlyApplications = allApplications.filter(app => 
          app.applied_at?.startsWith(monthYear)
        ).length;

        return {
          month,
          jobs: monthlyJobs,
          applications: monthlyApplications
        };
      });

      return {
        totalJobs,
        activeJobs,
        totalApplications,
        pendingApplications,
        reviewedApplications,
        interviewApplications,
        hiredApplications,
        monthlyStats,
        jobsByCategory: {
          jobs: jobs.length,
          internships: internships.length,
          remote: remote.length
        }
      };
    },
    enabled: !!user?.id,
  });
};

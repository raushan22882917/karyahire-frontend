
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface ApplicationWithJobData {
  id: string;
  status: string | null;
  applied_at: string | null;
  user_id: string | null;
  job_id: string | null;
  cover_letter: string | null;
  skill_match_percentage: number | null;
  job_category: 'jobs' | 'internship' | 'remote' | 'startup_ai' | 'govt_research';
  // Job data based on category
  job_data?: {
    id: string;
    title: string;
    location: string | null;
    company: string | null;
    company_id: string | null;
    recruiter_id: string | null;
    position: string | null;
    companies?: {
      id: string;
      name: string;
      logo_url: string | null;
      location: string | null;
    } | null;
  } | null;
  // User profile data
  profiles?: {
    id: string;
    full_name: string | null;
    email: string | null;
    phone_number: string | null;
    avatar_url: string | null;
  } | null;
}

export const useAllApplications = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['all-applications', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      try {
        // Fetch all applications for the current user
        const { data: applications, error: applicationsError } = await supabase
          .from('applications')
          .select('*')
          .eq('user_id', user.id)
          .order('applied_at', { ascending: false });

        if (applicationsError) {
          console.error('Error fetching applications:', applicationsError);
          throw applicationsError;
        }

        if (!applications || applications.length === 0) {
          return [];
        }

        // Group applications by job category to fetch job data efficiently
        const applicationsByCategory: Record<string, typeof applications> = {};
        applications.forEach(app => {
          const category = app.job_category;
          if (!applicationsByCategory[category]) {
            applicationsByCategory[category] = [];
          }
          applicationsByCategory[category].push(app);
        });

        // Fetch job data for each category
        const applicationsWithJobData: ApplicationWithJobData[] = [];

        for (const [category, apps] of Object.entries(applicationsByCategory)) {
          if (!apps || apps.length === 0) continue;
          
          const jobIds = apps.map(app => app.job_id).filter(Boolean);
          
          if (jobIds.length === 0) continue;

          let jobData: any[] = [];
          
          // Fetch job data based on category
          switch (category) {
            case 'jobs':
              const { data: jobs, error: jobsError } = await supabase
                .from('jobs')
                .select(`
                  id,
                  title,
                  location,
                  company,
                  company_id,
                  recruiter_id,
                  position,
                  companies(
                    id,
                    name,
                    logo_url,
                    location
                  )
                `)
                .in('id', jobIds);
              
              if (jobsError) {
                console.error('Error fetching jobs:', jobsError);
              } else {
                jobData = (jobs as any[]) || [];
              }
              break;

            case 'internship':
              const { data: internships, error: internshipError } = await supabase
                .from('internship')
                .select(`
                  id,
                  title,
                  location,
                  company,
                  company_id,
                  recruiter_id,
                  position,
                  companies(
                    id,
                    name,
                    logo_url,
                    location
                  )
                `)
                .in('id', jobIds);
              
              if (internshipError) {
                console.error('Error fetching internships:', internshipError);
              } else {
                jobData = (internships as any[]) || [];
              }
              break;

            case 'remote':
              const { data: remoteJobs, error: remoteError } = await supabase
                .from('remote')
                .select(`
                  id,
                  title,
                  location,
                  company,
                  company_id,
                  recruiter_id,
                  position,
                  companies(
                    id,
                    name,
                    logo_url,
                    location
                  )
                `)
                .in('id', jobIds);
              
              if (remoteError) {
                console.error('Error fetching remote jobs:', remoteError);
              } else {
                jobData = (remoteJobs as any[]) || [];
              }
              break;

            case 'startup_ai':
              const { data: startupJobs, error: startupError } = await supabase
                .from('startup_ai_jobs')
                .select(`
                  id,
                  title,
                  location,
                  company,
                  company_id,
                  recruiter_id,
                  position,
                  companies(
                    id,
                    name,
                    logo_url,
                    location
                  )
                `)
                .in('id', jobIds);
              
              if (startupError) {
                console.error('Error fetching startup AI jobs:', startupError);
              } else {
                jobData = (startupJobs as any[]) || [];
              }
              break;

            case 'govt_research':
              const { data: govtJobs, error: govtError } = await supabase
                .from('govt_research_jobs')
                .select(`
                  id,
                  title,
                  location,
                  company,
                  company_id,
                  recruiter_id,
                  position,
                  companies(
                    id,
                    name,
                    logo_url,
                    location
                  )
                `)
                .in('id', jobIds);
              
              if (govtError) {
                console.error('Error fetching government research jobs:', govtError);
              } else {
                jobData = (govtJobs as any[]) || [];
              }
              break;
          }

          // Combine applications with job data for this category
          const categoryApplications = apps.map(app => {
            const job = jobData.find(j => j.id === app.job_id);
            return {
              ...app,
              job_data: job ? {
                ...job,
                companies: job.companies
              } : null
            };
          });

          applicationsWithJobData.push(...categoryApplications);
        }

        // Fetch user profile data
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone_number, avatar_url')
          .eq('id', user.id);

        // Add profile data to each application
        const finalApplications = applicationsWithJobData.map(app => ({
          ...app,
          profiles: profiles?.find(profile => profile.id === app.user_id) || null
        }));

        return finalApplications;
      } catch (error) {
        console.error('Error in useAllApplications:', error);
        throw error;
      }
    },
    enabled: !!user?.id,
    retry: 1,
  });
};

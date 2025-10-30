import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface RecruiterApplication {
  id: string;
  user_id: string;
  status: string;
  applied_at: string;
  skill_match_percentage?: number;
  cover_letter?: string;
  resume_url?: string;
  notes?: string;
  recruiter_feedback?: string;
  application_type: 'job' | 'internship' | 'remote';
  // Direct IDs for filtering
  job_id?: string;
  internship_id?: string;
  remote_id?: string;
  // Job data based on type
  job_data?: {
    id: string;
    title: string;
    company: string;
    location?: string;
    position?: string;
    recruiter_id: string;
  } | null;
  // User profile data
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    phone_number?: string;
    avatar_url?: string;
  } | null;
}

export const useAllRecruiterApplications = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['recruiter-applications', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      try {
        const allApplications: RecruiterApplication[] = [];

        // 1. Fetch job applications with skill_match_percentage
        const { data: jobApplications, error: jobError } = await supabase
          .from('applications')
          .select(`
            id,
            user_id,
            job_id,
            status,
            applied_at,
            cover_letter,
            skill_match_percentage
          `)
          .order('applied_at', { ascending: false });

        if (jobError) {
          console.error('Error fetching job applications:', jobError);
        }

        // 2. Fetch internship applications
        const { data: internshipApplications, error: internshipError } = await supabase
          .from('internship_applications')
          .select(`
            id,
            user_id,
            internship_id,
            status,
            applied_at,
            skill_match_percentage,
            cover_letter,
            resume_url,
            notes,
            recruiter_feedback
          `)
          .order('applied_at', { ascending: false });

        if (internshipError) {
          console.error('Error fetching internship applications:', internshipError);
        }

        // 3. Fetch remote applications
        const { data: remoteApplications, error: remoteError } = await supabase
          .from('remote_applications')
          .select(`
            id,
            user_id,
            remote_id,
            status,
            applied_at,
            skill_match_percentage,
            cover_letter,
            resume_url,
            notes,
            recruiter_feedback
          `)
          .order('applied_at', { ascending: false });

        if (remoteError) {
          console.error('Error fetching remote applications:', remoteError);
        }

        // Get all job IDs from applications
        const jobIds = (jobApplications || []).map(app => app.job_id).filter(Boolean);
        const internshipIds = (internshipApplications || []).map(app => app.internship_id).filter(Boolean);
        const remoteIds = (remoteApplications || []).map(app => app.remote_id).filter(Boolean);

        // Fetch job details
        let jobDetails: any[] = [];
        if (jobIds.length > 0) {
          const { data: jobs, error: jobsError } = await supabase
            .from('jobs')
            .select('id, title, company, location, position, recruiter_id')
            .in('id', jobIds)
            .eq('recruiter_id', user.id);

          if (!jobsError) {
            jobDetails = jobs || [];
          }
        }

        // Fetch internship details
        let internshipDetails: any[] = [];
        if (internshipIds.length > 0) {
          const { data: internships, error: internshipsError } = await supabase
            .from('internship')
            .select('id, title, company, location, position, recruiter_id')
            .in('id', internshipIds)
            .eq('recruiter_id', user.id);

          if (!internshipsError) {
            internshipDetails = internships || [];
          }
        }

        // Fetch remote job details
        let remoteDetails: any[] = [];
        if (remoteIds.length > 0) {
          const { data: remoteJobs, error: remoteJobsError } = await supabase
            .from('remote')
            .select('id, title, company, location, position, recruiter_id')
            .in('id', remoteIds)
            .eq('recruiter_id', user.id);

          if (!remoteJobsError) {
            remoteDetails = remoteJobs || [];
          }
        }

        // Combine applications with job data
        if (jobApplications) {
          jobApplications.forEach(app => {
            const jobData = jobDetails.find(job => job.id === app.job_id);
            if (jobData) {
              allApplications.push({
                ...app,
                application_type: 'job' as const,
                job_id: app.job_id,
                job_data: jobData
              });
            }
          });
        }

        if (internshipApplications) {
          internshipApplications.forEach(app => {
            const internshipData = internshipDetails.find(internship => internship.id === app.internship_id);
            if (internshipData) {
              allApplications.push({
                ...app,
                application_type: 'internship' as const,
                internship_id: app.internship_id,
                job_data: internshipData
              });
            }
          });
        }

        if (remoteApplications) {
          remoteApplications.forEach(app => {
            const remoteData = remoteDetails.find(remote => remote.id === app.remote_id);
            if (remoteData) {
              allApplications.push({
                ...app,
                application_type: 'remote' as const,
                remote_id: app.remote_id,
                job_data: remoteData
              });
            }
          });
        }

        // Get all user IDs from applications
        const userIds = allApplications.map(app => app.user_id).filter(Boolean);

        // Fetch user profiles
        let userProfiles: any[] = [];
        if (userIds.length > 0) {
          const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone_number, avatar_url')
            .in('id', userIds);

          if (!profilesError) {
            userProfiles = profiles || [];
          }
        }

        // Add profile data to each application
        const finalApplications = allApplications.map(app => ({
          ...app,
          profiles: userProfiles.find(profile => profile.id === app.user_id) || null
        }));

        return finalApplications;
      } catch (error) {
        console.error('Error in useAllRecruiterApplications:', error);
        throw error;
      }
    },
    enabled: !!user?.id,
    retry: 1,
  });
};

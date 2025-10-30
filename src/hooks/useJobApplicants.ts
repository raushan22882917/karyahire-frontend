import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface JobApplicant {
  id: string;
  status: string | null;
  applied_at: string | null;
  user_id: string | null;
  job_id: string | null;
  cover_letter: string | null;
  skill_match_percentage?: number | null;
  profiles?: {
    id: string;
    full_name: string | null;
    email: string | null;
    phone_number: string | null;
    avatar_url: string | null;
    role: string | null;
    company_name: string | null;
    location: any;
  } | null;
  job?: {
    id: string;
    title: string;
    position: string | null;
    location: string | null;
    company: string | null;
    company_id: string | null;
    recruiter_id: string | null;
    companies?: {
      id: string;
      name: string;
      logo_url: string | null;
      location: string | null;
    } | null;
  } | null;
}

/**
 * Hook to fetch applicants for a specific job
 * 
 * This hook:
 * 1. Matches the jobId parameter with applications.job_id
 * 2. Ensures only applications for jobs owned by the current recruiter (jobs.recruiter_id = current_user.id)
 * 3. Fetches user profiles for all applicants
 * 4. Includes company information for the job
 * 
 * @param jobId - The ID of the job to fetch applicants for
 * @returns Query result with applicants data
 */
export const useJobApplicants = (jobId: string) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['job-applicants', jobId, user?.id],
    queryFn: async () => {
      if (!user?.id || !jobId) throw new Error('User not authenticated or job ID missing');
      
      // Step 1: Get applications for the specific job
      const { data: applications, error: applicationsError } = await supabase
        .from('applications')
        .select('*')
        .eq('job_id', jobId)
        .order('applied_at', { ascending: false });

      if (applicationsError) throw applicationsError;

      if (!applications || applications.length === 0) return [];

      // Step 2: Get job information to verify recruiter ownership
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select(`
          id,
          title,
          position,
          location,
          company,
          company_id,
          recruiter_id,
          companies(
            id,
            name,
            logo_url,
            location
          )
        `)
        .eq('id', jobId)
        .eq('recruiter_id', user.id)
        .single();

      if (jobError) throw jobError;

      // Step 3: Get user IDs to fetch profiles for all applicants
      const userIds = applications.map(app => app.user_id).filter(Boolean);
      
      // Step 4: Fetch profiles for applicants
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone_number, avatar_url, role, company_name, location')
        .in('id', userIds);

      // Step 5: Combine applications with profiles and job info
      const applicantsWithProfiles: JobApplicant[] = applications.map(app => {
        return {
          ...app,
          skill_match_percentage: app.skill_match_percentage ?? null,
          job: {
            ...jobData,
            // Use company name from companies table if available, otherwise fall back to company field
            company: jobData.companies?.name || jobData.company,
            companies: jobData.companies
          },
          profiles: profiles?.find(profile => profile.id === app.user_id) || null
        };
      });

      return applicantsWithProfiles;
    },
    enabled: !!user?.id && !!jobId,
  });
};
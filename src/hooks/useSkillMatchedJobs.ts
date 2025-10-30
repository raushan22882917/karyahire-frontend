import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSkillMatch, calculateSkillMatch } from './useSkillMatch';
import { Job, Internship, RemoteJob } from '@/types/job';

export interface SkillMatchedJob {
  id: string;
  title: string;
  description: string | null;
  job_type: string;
  experience_level: string | null;
  location: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_type: string | null;
  skills_required: string[] | null;
  education_required: string | null;
  posted_date: string | null;
  deadline: string | null;
  is_active: boolean | null;
  requirements: string | null;
  benefits: string | null;
  position: string | null;
  company: string | null;
  company_id: string | null;
  recruiter_id: string | null;
  external_url: string | null;
  created_at: string | null;
  button_status: string | null;
  job_category: 'jobs' | 'internship' | 'remote';
  company_info: {
    id: string;
    name: string;
    logo_url: string | null;
    location: string | null;
  } | null;
  recruiter_info: {
    id: string;
    company_name: string | null;
    company_logo: string | null;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  skill_match_percentage: number;
}

export const useSkillMatchedJobs = () => {
  const { data: userSkills = [] } = useSkillMatch();

  return useQuery({
    queryKey: ['skill-matched-jobs', userSkills],
    queryFn: async (): Promise<SkillMatchedJob[]> => {
      if (!userSkills || userSkills.length === 0) {
        return [];
      }

      const allJobs: SkillMatchedJob[] = [];

      try {
        // Fetch jobs
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select(`
            *,
            companies!jobs_company_id_fkey (
              id,
              name,
              logo_url,
              location
            ),
            recruiter_profile:profiles!jobs_recruiter_id_fkey (
              id,
              company_name,
              company_logo,
              full_name,
              avatar_url
            )
          `)
          .eq('is_active', true)
          .eq('button_status', 'quick apply');

        if (jobsError) {
          console.error('Error fetching jobs:', jobsError);
        } else if (jobsData) {
          jobsData.forEach(job => {
            const matchPercentage = calculateSkillMatch(userSkills, job.skills_required || []);
            if (matchPercentage > 80) {
              allJobs.push({
                ...job,
                job_category: 'jobs' as const,
                company_info: job.companies,
                recruiter_info: job.recruiter_profile,
                skill_match_percentage: matchPercentage
              });
            }
          });
        }

        // Fetch internships
        const { data: internshipsData, error: internshipsError } = await supabase
          .from('internship')
          .select(`
            *,
            companies (
              id,
              name,
              logo_url,
              location
            )
          `)
          .eq('is_active', true)
          .eq('button_status', 'quick apply');

        if (internshipsError) {
          console.error('Error fetching internships:', internshipsError);
        } else if (internshipsData) {
          internshipsData.forEach(internship => {
            const matchPercentage = calculateSkillMatch(userSkills, internship.skills_required || []);
            if (matchPercentage > 80) {
              allJobs.push({
                ...internship,
                job_category: 'internship' as const,
                company_info: internship.companies,
                recruiter_info: null,
                skill_match_percentage: matchPercentage
              });
            }
          });
        }

        // Fetch remote jobs
        const { data: remoteJobsData, error: remoteJobsError } = await supabase
          .from('remote')
          .select(`
            *,
            companies!remote_company_id_fkey (
              id,
              name,
              logo_url,
              location
            ),
            recruiter_profile:profiles!remote_recruiter_id_fkey (
              id,
              company_name,
              company_logo,
              full_name,
              avatar_url
            )
          `)
          .eq('is_active', true)
          .eq('button_status', 'quick apply');

        if (remoteJobsError) {
          console.error('Error fetching remote jobs:', remoteJobsError);
        } else if (remoteJobsData) {
          remoteJobsData.forEach(remoteJob => {
            const matchPercentage = calculateSkillMatch(userSkills, remoteJob.skills_required || []);
            if (matchPercentage > 80) {
              allJobs.push({
                ...remoteJob,
                job_category: 'remote' as const,
                company_info: remoteJob.companies,
                recruiter_info: remoteJob.recruiter_profile,
                skill_match_percentage: matchPercentage
              });
            }
          });
        }

        // Sort by skill match percentage (highest first)
        allJobs.sort((a, b) => b.skill_match_percentage - a.skill_match_percentage);

        return allJobs;
      } catch (error) {
        console.error('Error in useSkillMatchedJobs:', error);
        return [];
      }
    },
    enabled: !!userSkills && userSkills.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};


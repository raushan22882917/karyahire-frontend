import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { JobFilters } from '@/components/JobFilters';

import { Job } from '@/types/job';

export const useJobs = (filters: JobFilters = {
  searchTerm: '',
  location: '',
  jobType: '',
  experienceLevel: '',
  salaryMin: 0,
  salaryMax: 500000,
  skills: [],
  datePosted: 'all',
  isRemote: false,
  isActive: true,
  applyType: 'all'
}, page: number = 1, pageSize: number = 25) => {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['jobs', filters, page, pageSize],
    queryFn: async () => {
      let query = supabase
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
        `, { count: 'exact' });

      // Always filter for active jobs
      query = query.eq('is_active', true);

      // Text search using full-text search
      if (filters.searchTerm) {
        query = query.textSearch('title', filters.searchTerm, {
          type: 'plain',
          config: 'english'
        });
      }

      // Location filter
      if (filters.location) {
        if (filters.isRemote) {
          query = query.ilike('location', '%Remote%');
        } else {
          query = query.ilike('location', `%${filters.location}%`);
        }
      } else if (filters.isRemote) {
        query = query.ilike('location', '%Remote%');
      }

      // Job type filter
      if (filters.jobType) {
        query = query.eq('job_type', filters.jobType);
      }

      // Experience level filter
      if (filters.experienceLevel) {
        query = query.eq('experience_level', filters.experienceLevel);
      }

      // Salary range filter
      if (filters.salaryMin > 0) {
        query = query.gte('salary_min', filters.salaryMin);
      }
      if (filters.salaryMax < 500000) {
        query = query.lte('salary_max', filters.salaryMax);
      }

      // Skills filter - check if any of the required skills match
      if (filters.skills && filters.skills.length > 0) {
        query = query.overlaps('skills_required', filters.skills);
      }

      // Date posted filter
      if (filters.datePosted && filters.datePosted !== 'all') {
        const now = new Date();
        let cutoffDate: Date;
        
        switch (filters.datePosted) {
          case '24h':
            cutoffDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            break;
          case '3d':
            cutoffDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
            break;
          case '7d':
            cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case '30d':
            cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          default:
            cutoffDate = new Date(0);
        }
        
        query = query.gte('posted_date', cutoffDate.toISOString());
      }

      // Deadline filter - only show jobs that haven't expired
      query = query.or('deadline.is.null,deadline.gte.' + new Date().toISOString());

      // Order by posted date (latest first)
      query = query.order('posted_date', { ascending: false });

      // Apply pagination
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) {
        console.error('Error fetching jobs:', error);
        throw error;
      }

      return {
        data: data as unknown as Job[],
        count: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize)
      };
    },
  });
};

// Hook to get available filter options
export const useJobFilters = () => {
  return useQuery({
    queryKey: ['job-filters'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jobs')
        .select('job_type, experience_level, location, company, position, skills_required')
        .eq('is_active', true);
      
      if (error) throw error;
      
      // Flatten and deduplicate values
      const jobTypes = Array.from(new Set(data.map((j: any) => j.job_type).filter(Boolean)));
      const experienceLevels = Array.from(new Set(data.map((j: any) => j.experience_level).filter(Boolean)));
      const locations = Array.from(new Set(data.map((j: any) => j.location).filter(Boolean)));
      const companies = Array.from(new Set(data.map((j: any) => j.company).filter(Boolean)));
      const positions = Array.from(new Set(data.map((j: any) => j.position).filter(Boolean)));
      
      // Flatten all skills_required arrays, deduplicate
      const skills = Array.from(new Set(data.flatMap((j: any) => j.skills_required || []).filter(Boolean)));
      
      return { 
        jobTypes, 
        experienceLevels, 
        locations, 
        companies, 
        positions, 
        skills 
      };
    },
  });
};

// Hook to get job statistics
export const useJobStats = () => {
  return useQuery({
    queryKey: ['job-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jobs')
        .select('salary_min, salary_max, job_type, experience_level')
        .eq('is_active', true);
      
      if (error) throw error;
      
      const stats = {
        totalJobs: data.length,
        avgSalary: 0,
        jobTypeDistribution: {} as Record<string, number>,
        experienceLevelDistribution: {} as Record<string, number>
      };
      
      let totalSalary = 0;
      let salaryCount = 0;
      
      data.forEach((job: any) => {
        // Calculate average salary
        if (job.salary_min && job.salary_max) {
          totalSalary += (job.salary_min + job.salary_max) / 2;
          salaryCount++;
        }
        
        // Job type distribution
        if (job.job_type) {
          stats.jobTypeDistribution[job.job_type] = (stats.jobTypeDistribution[job.job_type] || 0) + 1;
        }
        
        // Experience level distribution
        if (job.experience_level) {
          stats.experienceLevelDistribution[job.experience_level] = (stats.experienceLevelDistribution[job.experience_level] || 0) + 1;
        }
      });
      
      stats.avgSalary = salaryCount > 0 ? totalSalary / salaryCount : 0;
      
      return stats;
    },
  });
};

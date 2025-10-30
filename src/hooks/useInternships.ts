
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { JobFilters } from '@/components/JobFilters';

import { Internship } from '@/types/job';

export const useInternships = (filters: JobFilters = {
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
    queryKey: ['internships', filters, page, pageSize],
    queryFn: async () => {
      let query = supabase
        .from('internship')
        .select(`
          *,
          companies (
            id,
            name,
            logo_url,
            location,
            description
          )
        `, { count: 'exact' });

      // Always filter for active internships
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

      // Deadline filter - only show internships that haven't expired
      query = query.or('deadline.is.null,deadline.gte.' + new Date().toISOString());

      // Order by posted date (latest first)
      query = query.order('posted_date', { ascending: false });

      // Apply pagination
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) {
        console.error('Error fetching internships:', error);
        throw error;
      }

      // Transform the data to ensure it matches our Internship interface
      const transformedData = (data || []).map((internship: any) => ({
        ...internship,
        // Ensure we have the required fields
        companies: internship.companies || null,
        recruiter_profile: null, // Add this field if needed
        duration: internship.duration || null,
        stipend: internship.stipend || null,
        // Add default values for missing fields
        remote: false,
        timezone: null
      }));

      return {
        data: transformedData as Internship[],
        count: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize)
      };
    },
  });
};

export const useInternship = (id: string) => {
  return useQuery({
    queryKey: ['internship', id],
    queryFn: async () => {
      console.log('Fetching internship:', id);
      
      const { data, error } = await supabase
        .from('internship')
        .select(`
          *,
          companies (
            id,
            name,
            logo_url,
            location,
            description
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching internship:', error);
        throw error;
      }

      if (!data) {
        throw new Error('Internship not found');
      }

      console.log('Internship fetched:', data);
      
      // Transform the data to match our Internship interface
      const transformedData: Internship = {
        ...data,
        companies: data.companies || null,
        recruiter_profile: null,
        duration: data.duration || null,
        stipend: data.stipend || null,
        remote: false,
        timezone: null
      };
      
      return transformedData;
    },
    enabled: !!id,
  });
};


import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Project {
  id: string;
  title: string;
  description: string | null;
  client_name: string | null;
  budget_min: number | null;
  budget_max: number | null;
  project_type: string | null;
  skills_required: string[] | null;
  difficulty_level: string | null;
  duration: string | null;
  posted_date: string | null;
  deadline: string | null;
  is_active: boolean | null;
}

export const useProjects = (filters: {
  projectType?: string;
  difficultyLevel?: string;
  budgetRange?: string;
}) => {
  return useQuery({
    queryKey: ['projects', filters],
    queryFn: async () => {
      let query = supabase
        .from('projects')
        .select('*')
        .eq('is_active', true)
        .order('posted_date', { ascending: false });

      if (filters.projectType && filters.projectType !== 'all') {
        query = query.eq('project_type', filters.projectType);
      }

      if (filters.difficultyLevel && filters.difficultyLevel !== 'all') {
        query = query.eq('difficulty_level', filters.difficultyLevel);
      }

      if (filters.budgetRange && filters.budgetRange !== 'all') {
        const [min, max] = filters.budgetRange.split('-').map(Number);
        if (min && max) {
          query = query.gte('budget_min', min * 1000).lte('budget_max', max * 1000);
        }
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      return data as Project[];
    },
  });
};

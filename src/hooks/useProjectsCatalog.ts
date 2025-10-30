
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ProjectCatalog {
  id: string;
  title: string;
  description: string | null;
  full_description: string | null;
  category: string | null;
  difficulty_level: string | null;
  duration: string | null;
  price_without_mentor: number;
  price_with_mentor: number;
  skills_required: string[] | null;
  image_url: string | null;
  status: string | null;
  rating: number | null;
  reviews_count: number | null;
  features: string[] | null;
  architecture: any;
  source_code_details: any;
  tutorials: string[] | null;
  mentor_details: any;
  created_at: string | null;
  updated_at: string | null;
}

export const useProjectsCatalog = () => {
  return useQuery({
    queryKey: ['projects-catalog'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects_catalog')
        .select('*')
        .eq('status', 'available')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects catalog:', error);
        throw error;
      }

      return data as ProjectCatalog[];
    },
  });
};

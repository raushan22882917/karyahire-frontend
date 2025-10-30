
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ApplicationData {
  jobId: string;
  jobCategory: 'jobs' | 'internship' | 'remote';
  coverLetter?: string;
  skillMatchPercentage: number;
}

export const useJobApplication = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, jobCategory, coverLetter, skillMatchPercentage }: ApplicationData) => {
      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      // Determine which table to use based on job category
      let tableName: string;
      let idColumn: string;
      let applicationData: any;

      switch (jobCategory) {
        case 'internship':
          tableName = 'internship_applications';
          idColumn = 'internship_id';
          applicationData = {
            user_id: user.id,
            internship_id: jobId,
            cover_letter: coverLetter,
            status: 'pending',
            applied_at: new Date().toISOString(),
            skill_match_percentage: skillMatchPercentage
          };
          break;
        case 'remote':
          tableName = 'remote_applications';
          idColumn = 'remote_id';
          applicationData = {
            user_id: user.id,
            remote_id: jobId,
            cover_letter: coverLetter,
            status: 'pending',
            applied_at: new Date().toISOString(),
            skill_match_percentage: skillMatchPercentage
          };
          break;
        default:
          // For jobs - use the main applications table
          tableName = 'applications';
          idColumn = 'job_id';
          applicationData = {
            user_id: user.id,
            job_id: jobId,
            cover_letter: coverLetter,
            status: 'pending',
            applied_at: new Date().toISOString()
          };
          break;
      }

      // Check if user already applied for this specific job/internship/remote job
      const { data: existingApplication, error: checkError } = await supabase
        .from(tableName)
        .select('id')
        .eq('user_id', user.id)
        .eq(idColumn, jobId)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        console.log('Check application error:', checkError);
        // Don't throw for PGRST116 (no rows) - that means user hasn't applied
      }

      if (existingApplication) {
        throw new Error('You have already applied for this position');
      }

      // Create new application
      const { data, error } = await supabase
        .from(tableName)
        .insert(applicationData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data, variables) => {
      toast.success('Application submitted successfully!');
      
      // Invalidate relevant queries based on job category
      if (variables.jobCategory === 'internship') {
        queryClient.invalidateQueries({ queryKey: ['internship-applications'] });
      } else if (variables.jobCategory === 'remote') {
        queryClient.invalidateQueries({ queryKey: ['remote-applications'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['applications'] });
      }
      
      queryClient.invalidateQueries({ queryKey: ['application-status'] });
      queryClient.invalidateQueries({ queryKey: ['all-applications'] });
    },
    onError: (error: any) => {
      if (error.code === '23505' || error.message?.includes('duplicate key') || error.message?.includes('already applied')) {
        toast.error('You have already applied for this position');
      } else {
        toast.error(error.message || 'Failed to submit application');
      }
    },
  });
};

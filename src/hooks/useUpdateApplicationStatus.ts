import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UpdateStatusParams {
  applicationId: string;
  newStatus: string;
  applicationType: 'job' | 'internship' | 'remote';
}

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ applicationId, newStatus, applicationType }: UpdateStatusParams) => {
      let tableName: string;
      
      switch (applicationType) {
        case 'internship':
          tableName = 'internship_applications';
          break;
        case 'remote':
          tableName = 'remote_applications';
          break;
        default:
          tableName = 'applications';
          break;
      }

      console.log(`Updating status in table: ${tableName}`, {
        applicationId,
        newStatus,
        applicationType
      });

      const { data, error } = await supabase
        .from(tableName)
        .update({ status: newStatus })
        .eq('id', applicationId)
        .select();

      if (error) {
        console.error(`Error updating status in ${tableName}:`, error);
        throw error;
      }

      console.log(`Successfully updated status in ${tableName}:`, data);
      return { success: true, data };
    },
    onSuccess: (data, variables) => {
      console.log('Status update successful:', { data, variables });
      toast.success('Status updated successfully!');
      // Invalidate relevant queries with more specific patterns
      queryClient.invalidateQueries({ queryKey: ['recruiter-applications'] });
      queryClient.invalidateQueries({ queryKey: ['all-applications'] });
      queryClient.invalidateQueries({ queryKey: ['job-applicants'] });
      // Force refetch to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['recruiter-applications'] });
    },
    onError: (error, variables) => {
      console.error('Error updating status:', { error, variables });
      toast.error('Failed to update status');
    },
  });
};

export const useBulkUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ applicationIds, newStatus, applicationTypes }: {
      applicationIds: string[];
      newStatus: string;
      applicationTypes: ('job' | 'internship' | 'remote')[];
    }) => {
      console.log('Bulk updating statuses:', { applicationIds, newStatus, applicationTypes });
      
      const updates = applicationIds.map(async (id, index) => {
        const applicationType = applicationTypes[index];
        let tableName: string;
        
        switch (applicationType) {
          case 'internship':
            tableName = 'internship_applications';
            break;
          case 'remote':
            tableName = 'remote_applications';
            break;
          default:
            tableName = 'applications';
            break;
        }

        console.log(`Updating ${id} in table: ${tableName}`);

        const { data, error } = await supabase
          .from(tableName)
          .update({ status: newStatus })
          .eq('id', id)
          .select();

        if (error) {
          console.error(`Error updating ${id} in ${tableName}:`, error);
          throw error;
        }

        console.log(`Successfully updated ${id} in ${tableName}:`, data);
        return { success: true, data };
      });

      const results = await Promise.all(updates);
      console.log('All bulk updates completed:', results);
      return { success: true, results };
    },
    onSuccess: (data, variables) => {
      console.log('Bulk status update successful:', { data, variables });
      toast.success('Statuses updated successfully!');
      // Invalidate relevant queries with more specific patterns
      queryClient.invalidateQueries({ queryKey: ['recruiter-applications'] });
      queryClient.invalidateQueries({ queryKey: ['all-applications'] });
      queryClient.invalidateQueries({ queryKey: ['job-applicants'] });
      // Force refetch to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['recruiter-applications'] });
    },
    onError: (error, variables) => {
      console.error('Error updating statuses:', { error, variables });
      toast.error('Failed to update statuses');
    },
  });
};

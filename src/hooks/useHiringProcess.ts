import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Candidate {
  id: string;
  full_name: string;
  email: string;
  status: string;
  applied_at: string;
  job_title: string;
  user_id: string;
  job_id: string;
}

export const useHiringProcess = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all applications for recruiter's jobs
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['hiring-process', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get all job IDs for the recruiter from different tables
      const [jobsData, internshipsData, remoteData] = await Promise.all([
        supabase.from('jobs').select('id, title').eq('recruiter_id', user.id),
        supabase.from('internship').select('id, title').eq('recruiter_id', user.id),
        supabase.from('remote').select('id, title').eq('recruiter_id', user.id)
      ]);

      const jobs = jobsData.data || [];
      const internships = internshipsData.data || [];
      const remote = remoteData.data || [];

      // Get applications for all job types
      const [jobsApplications, internshipApplications, remoteApplications] = await Promise.all([
        // Applications for regular jobs
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'jobs')
          .in('job_id', jobs.map(j => j.id)),
        // Applications for internships
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'internship')
          .in('job_id', internships.map(j => j.id)),
        // Applications for remote jobs
        supabase
          .from('applications')
          .select('*')
          .eq('job_category', 'remote')
          .in('job_id', remote.map(j => j.id))
      ]);

      // Combine all applications with their job data
      const allApplications = [
        ...(jobsApplications.data || []).map(app => ({
          ...app,
          job_title: jobs.find(j => j.id === app.job_id)?.title || ''
        })),
        ...(internshipApplications.data || []).map(app => ({
          ...app,
          job_title: internships.find(j => j.id === app.job_id)?.title || ''
        })),
        ...(remoteApplications.data || []).map(app => ({
          ...app,
          job_title: remote.find(j => j.id === app.job_id)?.title || ''
        }))
      ];

      const userIds = allApplications.map(app => app.user_id).filter(Boolean);
      
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      return allApplications.map(app => {
        const profile = profiles?.find(p => p.id === app.user_id);
        return {
          id: app.id,
          full_name: profile?.full_name || 'Anonymous',
          email: profile?.email || '',
          status: app.status || 'pending',
          applied_at: app.applied_at || '',
          job_title: app.job_title || '',
          user_id: app.user_id,
          job_id: app.job_id
        };
      });
    },
    enabled: !!user?.id,
  });

  // Update application status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ applicationId, newStatus }: { applicationId: string; newStatus: string }) => {
      const { error } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', applicationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hiring-process'] });
      toast({
        title: "Success",
        description: "Candidate status updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update candidate status",
        variant: "destructive",
      });
    },
  });

  // Get candidates by status
  const getCandidatesByStatus = (status: string) => {
    return applications.filter(candidate => candidate.status === status);
  };

  // Move candidate to next stage
  const moveToNextStage = async (applicationId: string, currentStatus: string) => {
    const statusFlow: Record<string, string> = {
      'pending': 'reviewed',
      'reviewed': 'interview',
      'interview': 'hired',
    };

    const nextStatus = statusFlow[currentStatus];
    if (nextStatus) {
      await updateStatusMutation.mutateAsync({ applicationId, newStatus: nextStatus });
    }
  };

  return {
    applications,
    isLoading,
    getCandidatesByStatus,
    moveToNextStage,
    updateStatusMutation,
  };
};
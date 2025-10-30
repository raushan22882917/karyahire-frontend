import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface InternshipApplication {
  id: string;
  internship_id: string;
  user_id: string;
  cover_letter: string | null;
  resume_url: string | null;
  skill_match_percentage: number | null;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
  applied_at: string | null;
  updated_at: string | null;
  notes: string | null;
  recruiter_feedback: string | null;
}

export interface InternshipApplicationWithDetails extends InternshipApplication {
  internship?: {
    id: string;
    title: string;
    description: string | null;
    location: string | null;
    company: string | null;
    company_id: string | null;
    recruiter_id: string | null;
    position: string | null;
    duration: string | null;
    stipend: number | null;
    companies?: {
      id: string;
      name: string;
      logo_url: string | null;
      location: string | null;
    } | null;
  } | null;
}

export const useInternshipApplications = (userId?: string) => {
  const { user } = useAuth();
  const targetUserId = userId || user?.id;
  
  return useQuery({
    queryKey: ['internship-applications', targetUserId],
    queryFn: async () => {
      if (!targetUserId) throw new Error('User ID is required');
      
      try {
        // Fetch internship applications for the specified user
        const { data: applications, error: applicationsError } = await supabase
          .from('internship_applications')
          .select('*')
          .eq('user_id', targetUserId)
          .order('applied_at', { ascending: false });

        if (applicationsError) {
          console.error('Error fetching internship applications:', applicationsError);
          throw applicationsError;
        }

        if (!applications || applications.length === 0) {
          return [];
        }

        // Get all internship IDs from applications
        const internshipIds = applications.map(app => app.internship_id).filter(Boolean);
        
        if (internshipIds.length === 0) {
          return applications.map(app => ({ ...app, internship: null }));
        }

        // Fetch internship details
        const { data: internships, error: internshipsError } = await supabase
          .from('internship')
          .select(`
            id,
            title,
            description,
            location,
            company,
            company_id,
            recruiter_id,
            position,
            duration,
            stipend,
            companies (
              id,
              name,
              logo_url,
              location
            )
          `)
          .in('id', internshipIds);

        if (internshipsError) {
          console.error('Error fetching internship details:', internshipsError);
          // Return applications without internship details if there's an error
          return applications.map(app => ({ ...app, internship: null }));
        }

        // Combine applications with internship data
        const applicationsWithDetails: InternshipApplicationWithDetails[] = applications.map(app => {
          const internship = internships?.find(internship => internship.id === app.internship_id) || null;
          return {
            ...app,
            internship
          };
        });

        return applicationsWithDetails;
      } catch (error) {
        console.error('Error in useInternshipApplications:', error);
        throw error;
      }
    },
    enabled: !!targetUserId,
  });
};

// Hook to get a single internship application by ID
export const useInternshipApplication = (applicationId: string) => {
  return useQuery({
    queryKey: ['internship-application', applicationId],
    queryFn: async () => {
      if (!applicationId) throw new Error('Application ID is required');
      
      try {
        const { data: application, error: applicationError } = await supabase
          .from('internship_applications')
          .select('*')
          .eq('id', applicationId)
          .single();

        if (applicationError) {
          console.error('Error fetching internship application:', applicationError);
          throw applicationError;
        }

        if (!application) {
          return null;
        }

        // Fetch internship details
        const { data: internship, error: internshipError } = await supabase
          .from('internship')
          .select(`
            id,
            title,
            description,
            location,
            company,
            company_id,
            recruiter_id,
            position,
            duration,
            stipend,
            companies (
              id,
              name,
              logo_url,
              location
            )
          `)
          .eq('id', application.internship_id)
          .single();

        if (internshipError) {
          console.error('Error fetching internship details:', internshipError);
          return { ...application, internship: null };
        }

        return {
          ...application,
          internship
        };
      } catch (error) {
        console.error('Error in useInternshipApplication:', error);
        throw error;
      }
    },
    enabled: !!applicationId,
  });
};

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { calculateSkillMatch } from '@/hooks/useSkillMatch';

interface ResumeAnalysisData {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  education?: Array<{
    name: string;
  }>;
  experience?: Array<{
    title: string;
    location: string;
    organization: string;
  }>;
  work_experience?: {
    total_experience_years?: number;
    positions?: Array<{
      title: string;
      company: string;
      duration: string;
    }>;
  };
  education_level?: {
    current_education_level?: string;
    degrees?: Array<{
      degree: string;
      institution: string;
      year: string;
    }>;
  };
  personal_info?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  summary?: string;
}

interface CandidateMatch {
  id: string;
  full_name: string;
  email: string;
  phone_number?: string;
  profile_data?: any;
  location?: any;
  user_type?: string;
  matchPercentage: number;
  matchingSkills: string[];
  experience: string;
  resumeAnalysis: ResumeAnalysisData;
}

interface SearchCriteria {
  minMatchPercentage: number;
  requiredSkills: string[];
  experienceLevel?: string;
  location?: string;
}

export const useCandidateMatching = (searchCriteria: SearchCriteria | null) => {
  return useQuery({
    queryKey: ['candidate-matching', searchCriteria],
    queryFn: async (): Promise<CandidateMatch[]> => {
      if (!searchCriteria) return [];

      console.log('Searching candidates with criteria:', searchCriteria);

      // First, get all profiles that are not recruiters
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .not('role', 'eq', 'recruiter');

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      if (!profiles) return [];

      // Get resume analyses for these users
      const userIds = profiles.map(profile => profile.id);
      const { data: resumeAnalyses, error: analysesError } = await supabase
        .from('resume_analyses')
        .select('*')
        .eq('analysis_status', 'completed')
        .in('user_id', userIds);

      if (analysesError) {
        console.error('Error fetching resume analyses:', analysesError);
        throw analysesError;
      }

      if (!resumeAnalyses) return [];

      console.log('Found resume analyses:', resumeAnalyses.length);

      // Create a map of user_id to profile for quick lookup
      const profileMap = new Map(profiles.map(profile => [profile.id, profile]));

      // Calculate matching scores and filter candidates
      const matchedCandidates: CandidateMatch[] = [];

      for (const analysis of resumeAnalyses) {
        try {
          const profile = profileMap.get(analysis.user_id);
          const analysisData = analysis.analysis_data as ResumeAnalysisData;
          
          if (!analysisData || !profile) {
            console.log('Skipping analysis - no profile or analysis data:', { 
              user_id: analysis.user_id, 
              hasProfile: !!profile, 
              hasAnalysisData: !!analysisData 
            });
            continue;
          }

          // Extract skills from the analysis_data
          const candidateSkills = analysisData.skills || [];
          const matchPercentage = calculateSkillMatch(candidateSkills, searchCriteria.requiredSkills);
          
          console.log(`Candidate ${profile.full_name}: ${matchPercentage}% match (${candidateSkills.length} skills)`);

          // Only include candidates meeting minimum match percentage
          if (matchPercentage >= searchCriteria.minMatchPercentage) {
            // Find matching skills using the same logic as calculateSkillMatch
            const normalizeSkill = (skill: string) => skill.toLowerCase().trim();
            const normalizedUserSkills = candidateSkills.map(normalizeSkill);
            const normalizedJobSkills = searchCriteria.requiredSkills.map(normalizeSkill);
            
            const matchingSkills: string[] = [];
            
            for (const jobSkill of normalizedJobSkills) {
              // Check for exact match
              if (normalizedUserSkills.includes(jobSkill)) {
                const originalSkill = candidateSkills.find(skill => 
                  normalizeSkill(skill) === jobSkill
                );
                if (originalSkill) matchingSkills.push(originalSkill);
                continue;
              }
              
              // Check for partial matches
              const partialMatch = candidateSkills.find(userSkill => {
                const normalizedUserSkill = normalizeSkill(userSkill);
                return normalizedUserSkill.includes(jobSkill) || jobSkill.includes(normalizedUserSkill);
              });
              
              if (partialMatch) {
                matchingSkills.push(partialMatch);
                continue;
              }
              
              // Check for word-based matches
              const jobSkillWords = jobSkill.split(/\s+/);
              const wordMatch = candidateSkills.find(userSkill => {
                const normalizedUserSkill = normalizeSkill(userSkill);
                return jobSkillWords.some(word => 
                  normalizedUserSkill.includes(word) || 
                  (word.length > 3 && normalizedUserSkill.split(/\s+/).some(userWord => 
                    userWord.includes(word) || word.includes(userWord)
                  ))
                );
              });
              
              if (wordMatch) {
                matchingSkills.push(wordMatch);
              }
            }

            // Determine experience level based on experience array
            let experience = 'Not specified';
            if (analysisData.experience && analysisData.experience.length > 0) {
              experience = analysisData.experience.map(exp => exp.title).join(', ');
            } else if (analysisData.work_experience?.total_experience_years) {
              experience = `${analysisData.work_experience.total_experience_years} years`;
            } else if (analysisData.education_level?.current_education_level) {
              experience = analysisData.education_level.current_education_level;
            }

            matchedCandidates.push({
              id: profile.id,
              full_name: profile.full_name || analysisData.name || 'Unknown',
              email: profile.email || analysisData.email || '',
              phone_number: analysisData.phone,
              profile_data: null, // This field doesn't exist in profiles table
              location: null, // This field doesn't exist in profiles table
              user_type: profile.role, // Use role instead of user_type
              matchPercentage,
              matchingSkills,
              experience,
              resumeAnalysis: analysisData,
            });
          }
        } catch (error) {
          console.error('Error processing candidate analysis:', error);
          continue;
        }
      }

      console.log('Matched candidates:', matchedCandidates.length);

      // Sort by match percentage descending
      return matchedCandidates.sort((a, b) => b.matchPercentage - a.matchPercentage);
    },
    enabled: !!searchCriteria,
  });
};

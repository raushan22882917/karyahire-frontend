import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Test function to verify skill extraction (can be removed in production)
export const testSkillExtraction = (analysisData: any) => {
  console.log('Testing skill extraction with data:', analysisData);
  
  const skills = analysisData?.skills;
  if (!skills) {
    console.log('❌ No skills found in analysis data');
    return [];
  }

  const tools = skills.tools || [];
  const technical = skills.technical || [];
  const softSkills = skills.soft_skills || [];
  
  const allSkills = [...tools, ...technical, ...softSkills];
  
  console.log('✅ Skill extraction result:', {
    tools: tools.length,
    technical: technical.length,
    softSkills: softSkills.length,
    total: allSkills.length,
    sampleSkills: allSkills.slice(0, 5)
  });
  
  return allSkills;
};

export const useSkillMatch = () => {
  return useQuery({
    queryKey: ['user-skills'],
    queryFn: async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          console.log('No authenticated user found for skill matching');
          return null;
        }

        console.log('Fetching skills for user:', user.id);

        const { data: resumeAnalysis, error } = await supabase
          .from('resume_analyses')
          .select('analysis_data, analysis_status, created_at')
          .eq('user_id', user.id)
          .eq('analysis_status', 'completed')
          .order('created_at', { ascending: false })
          .limit(1);

        if (error) {
          console.error('Error fetching resume analysis:', error);
          return null;
        }

        if (!resumeAnalysis || resumeAnalysis.length === 0) {
          console.log('No completed resume analysis found for user:', user.id);
          return null;
        }

        const analysisData = resumeAnalysis[0].analysis_data as any;
        console.log('Resume analysis data:', analysisData);
        
        // Test the skill extraction
        const testResult = testSkillExtraction(analysisData);
        
        // Extract skills from the actual data structure
        const skills = analysisData?.skills;
        if (!skills) {
          console.log('No skills found in analysis data');
          return [];
        }

        // Combine all skill categories
        const tools = skills.tools || [];
        const technical = skills.technical || [];
        const softSkills = skills.soft_skills || [];
        
        // Combine all skills into one array
        const allSkills = [...tools, ...technical, ...softSkills];
        console.log('Extracted skills:', { tools, technical, softSkills, allSkills });
        
        return allSkills;
      } catch (error) {
        console.error('Unexpected error in useSkillMatch:', error);
        return null;
      }
    },
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const calculateSkillMatch = (userSkills: string[], jobSkills: string[]): number => {
  if (!userSkills || !jobSkills || userSkills.length === 0 || jobSkills.length === 0) {
    console.log('Skill matching failed: Missing skills data', { userSkills, jobSkills });
    return 0;
  }

  const normalizeSkill = (skill: string) => {
    return skill
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '') // Remove special characters but keep spaces
      .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
      .trim();
  };

  const normalizedUserSkills = userSkills.map(normalizeSkill).filter(skill => skill.length > 0);
  const normalizedJobSkills = jobSkills.map(normalizeSkill).filter(skill => skill.length > 0);

  if (normalizedUserSkills.length === 0 || normalizedJobSkills.length === 0) {
    console.log('Skill matching failed: No valid skills after normalization', { normalizedUserSkills, normalizedJobSkills });
    return 0;
  }

  console.log('Calculating skill match:', { 
    userSkills: normalizedUserSkills, 
    jobSkills: normalizedJobSkills 
  });

  // Count matching skills with more flexible matching
  let matchCount = 0;
  let matchedSkills: string[] = [];
  
  for (const jobSkill of normalizedJobSkills) {
    // Check for exact match
    if (normalizedUserSkills.includes(jobSkill)) {
      matchCount++;
      matchedSkills.push(jobSkill);
      continue;
    }
    
    // Check for partial matches (one skill contains the other)
    const hasPartialMatch = normalizedUserSkills.some(userSkill => {
      if (userSkill.includes(jobSkill) || jobSkill.includes(userSkill)) {
        return true;
      }
      
      // Check for word-based matches
      const userWords = userSkill.split(/\s+/);
      const jobWords = jobSkill.split(/\s+/);
      
      return userWords.some(userWord => 
        jobWords.some(jobWord => 
          userWord.length > 2 && jobWord.length > 2 && 
          (userWord.includes(jobWord) || jobWord.includes(userWord))
        )
      );
    });
    
    if (hasPartialMatch) {
      matchCount++;
      matchedSkills.push(jobSkill);
      continue;
    }
    
    // Check for acronym matches (e.g., "ML" matches "Machine Learning")
    const hasAcronymMatch = normalizedUserSkills.some(userSkill => {
      if (userSkill.length <= 3 && jobSkill.length > 3) {
        // User skill is short, check if it's an acronym of job skill
        return jobSkill.split(/\s+/).some(word => 
          word.toLowerCase().startsWith(userSkill.toLowerCase())
        );
      }
      return false;
    });
    
    if (hasAcronymMatch) {
      matchCount++;
      matchedSkills.push(jobSkill);
      continue;
    }

    // Check for framework/library variations (e.g., "React" matches "React.js", "ReactJS")
    const hasFrameworkMatch = normalizedUserSkills.some(userSkill => {
      const userSkillClean = userSkill.replace(/\.js|js|\.ts|ts|\.py|py/gi, '');
      const jobSkillClean = jobSkill.replace(/\.js|js|\.ts|ts|\.py|py/gi, '');
      
      return userSkillClean === jobSkillClean || 
             userSkillClean.includes(jobSkillClean) || 
             jobSkillClean.includes(userSkillClean);
    });
    
    if (hasFrameworkMatch) {
      matchCount++;
      matchedSkills.push(jobSkill);
    }
  }

  const matchPercentage = Math.round((matchCount / normalizedJobSkills.length) * 100);
  
  console.log('Skill match result:', { 
    matchCount, 
    totalJobSkills: normalizedJobSkills.length, 
    matchPercentage, 
    matchedSkills 
  });

  return matchPercentage;
};

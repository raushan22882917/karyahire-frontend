
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface JobMatchAnalysisProps {
  jobId: string;
  jobTitle?: string;
  companyName?: string;
}

const JobMatchAnalysis = ({ jobId, jobTitle, companyName }: JobMatchAnalysisProps) => {
  const { data: analysisData, isLoading } = useQuery({
    queryKey: ['job-match-analysis', jobId],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('job-match', {
        body: { jobId }
      });
      
      if (error) throw error;
      return data;
    }
  });

  const { data: userProfile } = useQuery({
    queryKey: ['user-profile-for-match'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('profile_data')
        .single();
      
      if (error) throw error;
      return data;
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!analysisData || !userProfile) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-600">Unable to analyze job match. Please make sure your profile is complete.</p>
        </CardContent>
      </Card>
    );
  }

  const { matchScore, analysis } = analysisData;
  
  // Safely extract skills from profile_data
  const userSkills = userProfile.profile_data && 
    typeof userProfile.profile_data === 'object' && 
    userProfile.profile_data !== null &&
    'skills' in userProfile.profile_data 
      ? (userProfile.profile_data as any).skills || []
      : [];

  return (
    <div className="space-y-6">
      {/* Overall Match Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall Match Score</span>
            <Badge variant={matchScore >= 80 ? 'default' : matchScore >= 60 ? 'secondary' : 'destructive'}>
              {matchScore}%
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={matchScore} className="mb-2" />
          <p className="text-sm text-gray-600">
            {matchScore >= 80 && "Excellent match! You're highly qualified for this position."}
            {matchScore >= 60 && matchScore < 80 && "Good match! You meet most of the requirements."}
            {matchScore < 60 && "Partial match. Consider developing additional skills for this role."}
          </p>
        </CardContent>
      </Card>

      {/* Skills Analysis */}
      {analysis?.skillsAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>Skills Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.skillsAnalysis.matchedSkills?.length > 0 && (
              <div>
                <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Matched Skills ({analysis.skillsAnalysis.matchedSkills.length})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.skillsAnalysis.matchedSkills.map((skill: string, index: number) => (
                    <Badge key={index} variant="outline" className="border-green-400 text-green-700">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {analysis.skillsAnalysis.missingSkills?.length > 0 && (
              <div>
                <h4 className="font-medium text-red-700 mb-2 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  Missing Skills ({analysis.skillsAnalysis.missingSkills.length})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.skillsAnalysis.missingSkills.map((skill: string, index: number) => (
                    <Badge key={index} variant="outline" className="border-red-400 text-red-700">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Experience Analysis */}
      {analysis?.experienceMatch && (
        <Card>
          <CardHeader>
            <CardTitle>Experience Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              {analysis.experienceMatch.isMatch ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-yellow-600" />
              )}
              <span className="font-medium">
                {analysis.experienceMatch.isMatch ? 'Experience Requirement Met' : 'Experience Gap Identified'}
              </span>
            </div>
            <p className="text-sm text-gray-600">{analysis.experienceMatch.feedback}</p>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {analysis?.recommendations && analysis.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.recommendations.map((recommendation: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{recommendation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default JobMatchAnalysis;

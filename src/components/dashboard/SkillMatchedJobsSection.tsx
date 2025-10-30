import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Building2, MapPin, Clock, DollarSign, Target, Briefcase, Upload } from "lucide-react";
import { useSkillMatchedJobs, SkillMatchedJob } from '@/hooks/useSkillMatchedJobs';
import { useAllApplications } from '@/hooks/useAllApplications';
import { useAuth } from '@/contexts/AuthContext';
import { useSkillMatch } from '@/hooks/useSkillMatch';

const SkillMatchedJobsSection: React.FC = () => {
  const { data: skillMatchedJobs = [], isLoading, error } = useSkillMatchedJobs();
  const { data: applications = [] } = useAllApplications();
  const { data: userSkills = [] } = useSkillMatch();
  const { user } = useAuth();

  // Get set of applied job IDs
  const appliedJobIds = new Set(applications.map(app => app.job_id));

  // Filter out already applied jobs
  const availableJobs = skillMatchedJobs.filter(job => !appliedJobIds.has(job.id));

  const getJobTypeIcon = (jobCategory: string) => {
    switch (jobCategory) {
      case 'jobs':
        return <Briefcase className="h-4 w-4" />;
      case 'internship':
        return <Target className="h-4 w-4" />;
      case 'remote':
        return <Zap className="h-4 w-4" />;
      default:
        return <Briefcase className="h-4 w-4" />;
    }
  };

  const getJobTypeLabel = (jobCategory: string) => {
    switch (jobCategory) {
      case 'jobs':
        return 'Full-time';
      case 'internship':
        return 'Internship';
      case 'remote':
        return 'Remote';
      default:
        return 'Job';
    }
  };

  const getJobTypeColor = (jobCategory: string) => {
    switch (jobCategory) {
      case 'jobs':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'internship':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'remote':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  // Show message if user doesn't have skills yet
  if (!userSkills || userSkills.length === 0) {
    return (
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Target className="h-5 w-5 text-orange-400" />
            Skill-Matched Jobs
          </CardTitle>
          <CardDescription className="text-gray-300">
            Jobs that match your skills (80%+ match)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Upload className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 mb-2">No skills detected</p>
            <p className="text-sm text-gray-500 mb-4">
              Upload your resume to analyze your skills and find matching jobs
            </p>
            <Button 
              variant="outline" 
              className="border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
              onClick={() => window.location.href = '/dashboard?tab=resume'}
            >
              Upload Resume
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Target className="h-5 w-5 text-orange-400" />
            Skill-Matched Jobs
          </CardTitle>
          <CardDescription className="text-gray-300">
            Finding jobs that match your skills (80%+ match)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-400 mx-auto mb-4"></div>
            <p className="text-orange-300">Finding your perfect job matches...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Target className="h-5 w-5 text-orange-400" />
            Skill-Matched Jobs
          </CardTitle>
          <CardDescription className="text-gray-300">
            Jobs that match your skills (80%+ match)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-400 mb-4">Error loading skill-matched jobs</p>
            <Button 
              variant="outline" 
              className="border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (availableJobs.length === 0) {
    return (
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Target className="h-5 w-5 text-orange-400" />
            Skill-Matched Jobs
          </CardTitle>
          <CardDescription className="text-gray-300">
            Jobs that match your skills (80%+ match)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 mb-2">No skill-matched jobs available</p>
            <p className="text-sm text-gray-500">
              {skillMatchedJobs.length > 0 
                ? "You've already applied to all available matches"
                : "No jobs currently match your skills with 80%+ accuracy. Check back later for new opportunities!"
              }
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Target className="h-5 w-5 text-orange-400" />
          Skill-Matched Jobs
        </CardTitle>
        <CardDescription className="text-gray-300">
          {availableJobs.length} jobs with 80%+ skill match and quick apply
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[500px] overflow-y-auto">
          {availableJobs.map((job) => (
            <div
              key={`${job.job_category}-${job.id}`}
              className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/30 hover:border-orange-500/40 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-white text-lg">{job.title}</h3>
                    <Badge className={getJobTypeColor(job.job_category)}>
                      {getJobTypeIcon(job.job_category)}
                      <span className="ml-1">{getJobTypeLabel(job.job_category)}</span>
                    </Badge>
                  </div>
                  
                  {job.company_info && (
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-300">{job.company_info.name}</span>
                    </div>
                  )}
                  
                  {job.location && (
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-300">{job.location}</span>
                    </div>
                  )}
                </div>
                
                <div className="text-right">
                  <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 mb-2">
                    {job.skill_match_percentage}% Match
                  </Badge>
                  <div className="text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {job.posted_date ? new Date(job.posted_date).toLocaleDateString() : 'Recently'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  {job.salary_min && job.salary_max && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span>${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}</span>
                    </div>
                  )}
                  {job.experience_level && (
                    <span>{job.experience_level}</span>
                  )}
                </div>
                
                <Button 
                  size="sm"
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Quick Apply
                </Button>
              </div>
              
              {job.skills_required && job.skills_required.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-600/30">
                  <div className="flex flex-wrap gap-2">
                    {job.skills_required.slice(0, 5).map((skill, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="bg-gray-600/50 text-gray-200 border-gray-500/30"
                      >
                        {skill}
                      </Badge>
                    ))}
                    {job.skills_required.length > 5 && (
                      <Badge variant="secondary" className="bg-gray-600/50 text-gray-200 border-gray-500/30">
                        +{job.skills_required.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-600/30">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              <span>Showing {availableJobs.length} of {skillMatchedJobs.length} total matches</span>
              <br />
              <span className="text-orange-400">All jobs have Quick Apply enabled</span>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              className="border-orange-500/50 text-orange-400 hover:bg-orange-500/20"
              onClick={() => window.location.href = '/jobs'}
            >
              Browse All Jobs
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SkillMatchedJobsSection;

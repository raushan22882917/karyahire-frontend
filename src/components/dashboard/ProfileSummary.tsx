import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useResumeAnalyses } from "@/hooks/useResumeAnalysis";

const ProfileSummary = () => {
  const { analyses = [], isLoading } = useResumeAnalyses();
  const { user } = useAuth();

  if (isLoading) return <div className="text-center py-4 text-gray-300">Loading profile data...</div>;

  const latestAnalysis = analyses[0]; // Get the most recent analysis
  const data = latestAnalysis?.analysis_data || {};

  // Get candidate name from either new or legacy format
  const getCandidateName = () => {
    return data.candidate_info?.name || data['Full Name'] || user?.user_metadata?.full_name || 'Your Name';
  };

  // Get technical skills count
  const getTechnicalSkillsCount = () => {
    const skills = data.skills?.technical || data['Tech Skills'] || [];
    return skills.length;
  };

  // Get soft skills count
  const getSoftSkillsCount = () => {
    const skills = data.skills?.soft_skills || data['Soft Skills'] || [];
    return skills.length;
  };

  // Get tools count
  const getToolsCount = () => {
    const tools = data.skills?.tools || data['Tools / Platforms'] || [];
    return tools.length;
  };

  // Get projects count
  const getProjectsCount = () => {
    const projects = data.projects || [];
    return projects.length;
  };

  // Get experience count
  const getExperienceCount = () => {
    const experience = data.experience || data['Work Experience'] || [];
    return experience.length;
  };

  // Get education count
  const getEducationCount = () => {
    const education = data.education || data['Education'] || [];
    return education.length;
  };

  if (analyses.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-gray-400 mb-4">No resume analysis data available</p>
        <Button 
          variant="outline" 
          className="border-orange-500/50 text-orange-400 hover:bg-orange-500/20"
          onClick={() => window.location.hash = '#resume'}
        >
          Upload Resume
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Candidate Info */}
      <div className="text-center p-6 bg-gray-800/30 rounded-xl border border-gray-700/50">
        <div className="text-2xl font-bold text-white mb-2">{getCandidateName()}</div>
        {data.candidate_info?.email && (
          <div className="text-gray-300 mb-1">{data.candidate_info.email}</div>
        )}
        {data.candidate_info?.phone && (
          <div className="text-gray-400 text-sm">{data.candidate_info.phone}</div>
        )}
        {data.experience_level?.level && (
          <div className="mt-3">
            <Badge className="bg-orange-500/20 text-orange-300 border border-orange-500/30">
              {data.experience_level.level}
            </Badge>
          </div>
        )}
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-2xl font-bold text-orange-400 mb-1">{getTechnicalSkillsCount()}</div>
          <div className="text-sm text-gray-300">Technical Skills</div>
        </div>
        
        <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-2xl font-bold text-blue-400 mb-1">{getToolsCount()}</div>
          <div className="text-sm text-gray-300">Tools & Platforms</div>
        </div>
        
        <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-2xl font-bold text-green-400 mb-1">{getProjectsCount()}</div>
          <div className="text-sm text-gray-300">Projects</div>
        </div>
        
        <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-2xl font-bold text-purple-400 mb-1">{getExperienceCount()}</div>
          <div className="text-sm text-gray-300">Work Experience</div>
        </div>
      </div>
      
      {/* Latest Analysis Summary */}
      {data.summary && (
        <div className="p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-xl border border-blue-500/30">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="h-5 w-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">AI Assessment Summary</h3>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            {data.summary}
          </p>
        </div>
      )}
      
      {/* Analysis File Info */}
      <div className="p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-5 w-5 text-orange-400" />
          <h3 className="text-lg font-semibold text-white">Analysis Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">File:</span>
            <span className="text-white ml-2">{latestAnalysis.file_name}</span>
          </div>
          <div>
            <span className="text-gray-400">Status:</span>
            <Badge className={`ml-2 ${
              latestAnalysis.analysis_status === 'completed' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
              latestAnalysis.analysis_status === 'processing' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
              latestAnalysis.analysis_status === 'failed' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
              'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
            }`}>
              {latestAnalysis.analysis_status}
            </Badge>
          </div>
          <div>
            <span className="text-gray-400">Analyzed:</span>
            <span className="text-white ml-2">
              {new Date(latestAnalysis.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
          <div>
            <span className="text-gray-400">Total Analyses:</span>
            <span className="text-white ml-2">{analyses.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSummary;

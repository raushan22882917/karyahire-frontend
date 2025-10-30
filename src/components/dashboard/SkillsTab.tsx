import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Users, Wrench, Brain, TrendingUp, BarChart3 } from "lucide-react";
import { useResumeAnalyses } from '@/hooks/useResumeAnalysis';

const SkillsTab: React.FC = () => {
  const { analyses: resumeAnalyses = [], isLoading } = useResumeAnalyses();

  // Get the latest resume analysis for comprehensive skills data
  const latestAnalysis = resumeAnalyses[0];
  const analysisData = latestAnalysis?.analysis_data || {};

  // Extract skills from resume analysis - handle both new and legacy formats
  const technicalSkills = analysisData.skills?.technical || analysisData['Tech Skills'] || [];
  const toolSkills = analysisData.skills?.tools || analysisData['Tools / Platforms'] || [];
  const softSkills = analysisData.skills?.soft_skills || analysisData['Soft Skills'] || [];
  
  // Combine all skills for statistics
  const allSkills = [...technicalSkills, ...toolSkills, ...softSkills];
  
  // Get skill statistics
  const totalSkills = allSkills.length;
  const technicalCount = technicalSkills.length;
  const toolsCount = toolSkills.length;
  const softCount = softSkills.length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-8 text-gray-300">Loading skills data...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Skills Overview Card */}
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Brain className="h-5 w-5 text-orange-400" />
            Skills Overview
          </CardTitle>
          <CardDescription className="text-gray-300">
            Comprehensive skills analysis from your resume and AI assessment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-700/40 rounded-lg">
              <div className="text-2xl font-bold text-orange-400">{totalSkills}</div>
              <div className="text-sm text-gray-300">Total Skills</div>
            </div>
            <div className="text-center p-4 bg-gray-700/40 rounded-lg">
              <div className="text-2xl font-bold text-blue-400">{technicalCount}</div>
              <div className="text-sm text-gray-300">Technical</div>
            </div>
            <div className="text-center p-4 bg-gray-700/40 rounded-lg">
              <div className="text-2xl font-bold text-green-400">{toolsCount}</div>
              <div className="text-sm text-gray-300">Tools</div>
            </div>
            <div className="text-center p-4 bg-gray-700/40 rounded-lg">
              <div className="text-2xl font-bold text-purple-400">{softCount}</div>
              <div className="text-sm text-gray-300">Soft Skills</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Technical Skills Card */}
      {technicalSkills.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Code className="h-5 w-5 text-orange-400" />
              Technical Skills
            </CardTitle>
            <CardDescription className="text-gray-300">
              Programming languages, frameworks, and technical competencies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {technicalSkills.map((skill, i) => (
                <Badge 
                  key={i} 
                  className="bg-orange-900/50 hover:bg-orange-800/60 text-orange-100 border border-orange-800/50 px-3 py-1"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tools & Platforms Card */}
      {toolSkills.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Wrench className="h-5 w-5 text-green-400" />
              Tools & Platforms
            </CardTitle>
            <CardDescription className="text-gray-300">
              Software, platforms, and development tools you're proficient with
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {toolSkills.map((tool, i) => (
                <Badge 
                  key={i} 
                  className="bg-green-900/50 hover:bg-green-800/60 text-green-100 border border-green-800/50 px-3 py-1"
                >
                  {tool}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Soft Skills Card */}
      {softSkills.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Users className="h-5 w-5 text-purple-400" />
              Soft Skills
            </CardTitle>
            <CardDescription className="text-gray-300">
              Interpersonal and professional skills that enhance your work
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {softSkills.map((skill, i) => (
                <Badge 
                  key={i} 
                  className="bg-purple-900/50 hover:bg-purple-800/60 text-purple-100 border border-purple-800/50 px-3 py-1"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skills Distribution Chart */}
      {totalSkills > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <BarChart3 className="h-5 w-5 text-blue-400" />
              Skills Distribution
            </CardTitle>
            <CardDescription className="text-gray-300">
              Visual breakdown of your skills by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Technical Skills Bar */}
              {technicalCount > 0 && (
                <div>
                  <div className="flex justify-between text-sm text-gray-300 mb-2">
                    <span>Technical Skills</span>
                    <span>{technicalCount} skills</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                      className="bg-orange-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(technicalCount / totalSkills) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Tools Bar */}
              {toolsCount > 0 && (
                <div>
                  <div className="flex justify-between text-sm text-gray-300 mb-2">
                    <span>Tools & Platforms</span>
                    <span>{toolsCount} tools</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                      className="bg-green-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(toolsCount / totalSkills) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Soft Skills Bar */}
              {softCount > 0 && (
                <div>
                  <div className="flex justify-between text-sm text-gray-300 mb-2">
                    <span>Soft Skills</span>
                    <span>{softCount} skills</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                      className="bg-purple-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(softCount / totalSkills) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Skills Found */}
      {totalSkills === 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <Code className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">No Skills Found</h3>
              <p className="text-gray-400">
                Upload your resume to get started with skills analysis and AI-powered insights.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SkillsTab;

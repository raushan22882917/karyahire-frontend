import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, GraduationCap, FolderOpen, Calendar, MapPin, Building, Award, Clock } from "lucide-react";
import { useAllApplications } from '@/hooks/useAllApplications';
import { useResumeAnalyses } from '@/hooks/useResumeAnalysis';

const ExperienceTab: React.FC = () => {
  const { data: applications = [], isLoading: applicationsLoading, error: applicationsError } = useAllApplications();
  const { analyses: resumeAnalyses = [], isLoading: resumeLoading } = useResumeAnalyses();

  const isLoading = applicationsLoading || resumeLoading;
  
  // Get the latest resume analysis for comprehensive experience data
  const latestAnalysis = resumeAnalyses[0];
  const analysisData = latestAnalysis?.analysis_data || {};

  // Extract experience data from resume analysis - handle both new and legacy formats
  const workExperience = analysisData.experience || analysisData['Work Experience'] || [];
  const education = analysisData.education || analysisData['Education'] || [];
  const projects = analysisData.projects || analysisData['Projects'] || [];
  const certifications = analysisData.certifications || analysisData['Certifications'] || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-8 text-gray-300">Loading experience data...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state if there's an issue with applications
  if (applicationsError) {
    console.error('Error loading applications:', applicationsError);
  }

  return (
    <div className="space-y-6">
      {/* Work Experience Card */}
      {workExperience.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Briefcase className="h-5 w-5 text-orange-400" />
              Work Experience
            </CardTitle>
            <CardDescription className="text-gray-300">
              Your professional work history and achievements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {workExperience.map((exp, index) => (
                <div key={index} className="border-l-4 border-orange-500/50 pl-6 py-4 bg-gray-700/20 rounded-r-lg">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {exp['Job Title'] || exp.title || 'Position Title'}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-300 mb-2">
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4 text-orange-400" />
                          <span>{exp['Company Name'] || exp.company || 'Company Name'}</span>
                        </div>
                        {exp.Duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-blue-400" />
                            <span>{exp.Duration}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {exp['Key Responsibilities / Achievements'] && exp['Key Responsibilities / Achievements'].length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-200">Key Responsibilities & Achievements:</h4>
                      <ul className="space-y-1.5">
                        {exp['Key Responsibilities / Achievements'].map((achievement, i) => (
                          <li key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                            <span className="text-orange-400 text-xs mt-1">•</span>
                            <span className="leading-relaxed">{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Education Card */}
      {education.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <GraduationCap className="h-5 w-5 text-blue-400" />
              Education
            </CardTitle>
            <CardDescription className="text-gray-300">
              Your academic background and qualifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {education.map((edu, index) => (
                <div key={index} className="border-l-4 border-blue-500/50 pl-6 py-4 bg-gray-700/20 rounded-r-lg">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {edu.Degree || edu.degree || 'Degree'}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-300 mb-2">
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4 text-blue-400" />
                          <span>{edu['Institute Name'] || edu.institution || 'Institution'}</span>
                        </div>
                        {edu.Duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-green-400" />
                            <span>{edu.Duration}</span>
                          </div>
                        )}
                      </div>
                      {edu['CGPA / Percentage'] && (
                        <div className="flex items-center gap-1 text-sm text-gray-300">
                          <Award className="h-4 w-4 text-green-400" />
                          <span>CGPA/Percentage: {edu['CGPA / Percentage']}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Projects Card */}
      {projects.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <FolderOpen className="h-5 w-5 text-green-400" />
              Projects
            </CardTitle>
            <CardDescription className="text-gray-300">
              Your portfolio projects and technical work
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {projects.map((project, index) => (
                <div key={index} className="border-l-4 border-green-500/50 pl-6 py-4 bg-gray-700/20 rounded-r-lg">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {project['Project Title'] || project.title || 'Project Title'}
                      </h3>
                      <p className="text-gray-300 text-sm mb-2">
                        {project.Description || project.description || 'Project description'}
                      </p>
                    </div>
                    {project.Link && (
                      <a
                        href={project.Link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-400 hover:text-green-300 text-sm underline flex items-center gap-1"
                      >
                        View Project
                      </a>
                    )}
                  </div>
                  
                  {project['Tech Stack'] && project['Tech Stack'].length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-200">Tech Stack:</h4>
                      <div className="flex flex-wrap gap-2">
                        {project['Tech Stack'].map((tech, i) => (
                          <Badge 
                            key={i} 
                            className="bg-green-900/50 hover:bg-green-800/60 text-green-100 border border-green-800/50"
                          >
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Certifications Card */}
      {certifications.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Award className="h-5 w-5 text-purple-400" />
              Certifications
            </CardTitle>
            <CardDescription className="text-gray-300">
              Your professional certifications and achievements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {certifications.map((cert, index) => (
                <div key={index} className="border-l-4 border-purple-500/50 pl-6 py-4 bg-gray-700/20 rounded-r-lg">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {cert.name || cert.title || 'Certification Name'}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-300">
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4 text-purple-400" />
                          <span>{cert.issuer || 'Issuing Organization'}</span>
                        </div>
                        {cert.date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-blue-400" />
                            <span>{cert.date}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

     

      {/* No Experience Found */}
      {workExperience.length === 0 && education.length === 0 && projects.length === 0 && applications.length === 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <Briefcase className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">No Experience Data Found</h3>
              <p className="text-gray-400">
                Upload your resume to get started with comprehensive experience analysis and AI-powered insights.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Applications Message */}
      {applications.length === 0 && (workExperience.length > 0 || education.length > 0 || projects.length > 0) && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg">
          <CardContent className="p-6">
            <div className="text-center py-6">
              <Briefcase className="h-8 w-8 text-gray-500 mx-auto mb-2" />
              <h3 className="text-sm font-medium text-gray-300 mb-1">No Job Applications Yet</h3>
              <p className="text-gray-400 text-xs">
                Start applying to jobs to track your application progress here.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExperienceTab;

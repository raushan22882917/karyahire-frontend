import React from 'react';
import { Badge } from "@/components/ui/badge";
import { FileText, User, Mail, Phone, Linkedin, Github, MapPin, Code, Wrench, Users, Trophy, Heart, Briefcase, ExternalLink, Target, Brain } from "lucide-react";

interface AnalysisData {
  id: string;
  file_name?: string;
  analysis_data: {
    skills?: {
      tools?: string[];
      technical?: string[];
      soft_skills?: string[];
    };
    summary?: string;
    projects?: Array<{
      Link?: string;
      'Tech Stack'?: string[];
      Description?: string;
      'Project Title'?: string;
    }>;
    education?: Array<{
      Degree?: string;
      Duration?: string;
      'Institute Name'?: string;
      'CGPA / Percentage'?: string;
    }>;
    experience?: Array<{
      Duration?: string;
      'Job Title'?: string;
      'Company Name'?: string;
      'Key Responsibilities / Achievements'?: string[];
    }>;
    candidate_info?: {
      name?: string;
      email?: string;
      phone?: string;
      linkedin?: string;
      location?: string;
      portfolio?: string;
    };
    certifications?: Array<{
      name?: string;
      title?: string;
      issuer?: string;
      date?: string;
    }>;
    experience_level?: {
      level?: string;
      message?: string;
      ai_assessment?: string;
    };
    // Legacy format support
    'Full Name'?: string;
    'Professional Summary'?: string;
    'Email Address'?: string;
    'Phone Number'?: string;
    'LinkedIn URL'?: string;
    'GitHub / Portfolio URL'?: string;
    'Location'?: string;
    'Tech Skills'?: string[];
    'Soft Skills'?: string[];
    'Awards / Honors'?: string[];
    'Hobbies / Interests'?: string[];
    'Work Experience'?: Array<{
      'Job Title'?: string;
      'Company Name'?: string;
      'Duration'?: string;
      'Key Responsibilities / Achievements'?: string[];
    }>;
    'Education'?: Array<{
      'Degree'?: string;
      'Institute Name'?: string;
      'Duration'?: string;
      'CGPA / Percentage'?: string;
    }>;
    'Tools / Platforms'?: string[];
  };
  created_at: string;
}

interface AnalysisDataCardProps {
  analysis: AnalysisData;
}

// Helper component to render a single analysis_data entry in a beautiful format
const AnalysisDataCard: React.FC<AnalysisDataCardProps> = ({ analysis }) => {
  const data = analysis.analysis_data || {};
  const createdAt = new Date(analysis.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Helper function to safely render arrays
  const renderArray = (items: any[] | undefined, renderItem: (item: any, index: number) => React.ReactNode) => {
    if (!items || !Array.isArray(items)) return null;
    return items.map(renderItem);
  };

  // Get candidate name from either new or legacy format
  const getCandidateName = () => {
    return data.candidate_info?.name || data['Full Name'] || 'Your Name';
  };

  // Get candidate email from either new or legacy format
  const getCandidateEmail = () => {
    return data.candidate_info?.email || data['Email Address'] || '';
  };

  // Get candidate phone from either new or legacy format
  const getCandidatePhone = () => {
    return data.candidate_info?.phone || data['Phone Number'] || '';
  };

  // Get candidate linkedin from either new or legacy format
  const getCandidateLinkedin = () => {
    return data.candidate_info?.linkedin || data['LinkedIn URL'] || '';
  };

  // Get candidate portfolio from either new or legacy format
  const getCandidatePortfolio = () => {
    return data.candidate_info?.portfolio || data['GitHub / Portfolio URL'] || '';
  };

  // Get candidate location from either new or legacy format
  const getCandidateLocation = () => {
    return data.candidate_info?.location || data['Location'] || '';
  };

  // Get summary from either new or legacy format
  const getSummary = () => {
    return data.summary || data['Professional Summary'] || '';
  };

  // Get technical skills from either new or legacy format
  const getTechnicalSkills = () => {
    return data.skills?.technical || data['Tech Skills'] || [];
  };

  // Get soft skills from either new or legacy format
  const getSoftSkills = () => {
    return data.skills?.soft_skills || data['Soft Skills'] || [];
  };

  // Get tools from either new or legacy format
  const getTools = () => {
    return data.skills?.tools || data['Tools / Platforms'] || [];
  };

  // Get projects from either new or legacy format
  const getProjects = () => {
    return data.projects || [];
  };

  // Get experience from either new or legacy format
  const getExperience = () => {
    return data.experience || data['Work Experience'] || [];
  };

  // Get education from either new or legacy format
  const getEducation = () => {
    return data.education || data['Education'] || [];
  };

  return (
    <div className="border border-gray-700/50 rounded-2xl bg-gray-800/50 backdrop-blur-sm shadow-lg p-6 hover:border-orange-500/30 transition-all duration-300">
      <div className="flex items-center gap-3 mb-4">
        <FileText className="h-6 w-6 text-orange-400" />
        <div className="font-bold text-lg text-white">{analysis.file_name || 'Resume Analysis'}</div>
        <span className="text-xs text-gray-400">{createdAt}</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left column: Personal & Contact */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xl font-semibold text-white">
            <User className="h-5 w-5 text-orange-400" /> 
            {getCandidateName()}
          </div>
          
          {getSummary() && (
            <div className="text-gray-300 italic border-l-2 border-orange-500 pl-3 py-1">
              {getSummary()}
            </div>
          )}
          
          <div className="flex flex-wrap gap-2 mt-2">
            {getCandidateEmail() && (
              <Badge className="flex items-center gap-1 bg-gray-700 hover:bg-gray-600 text-gray-200">
                <Mail className="h-3.5 w-3.5" />
                <span className="max-w-[150px] truncate">{getCandidateEmail()}</span>
              </Badge>
            )}
            
            {getCandidatePhone() && (
              <Badge className="flex items-center gap-1 bg-gray-700 hover:bg-gray-600 text-gray-200">
                <Phone className="h-3.5 w-3.5" />
                {getCandidatePhone()}
              </Badge>
            )}
            
            {getCandidateLinkedin() && (
              <a href={getCandidateLinkedin()} target="_blank" rel="noopener noreferrer">
                <Badge className="flex items-center gap-1 bg-[#0A66C2] hover:bg-[#0a5cad] text-white">
                  <Linkedin className="h-3.5 w-3.5" />
                  LinkedIn
                </Badge>
              </a>
            )}
            
            {getCandidatePortfolio() && (
              <a href={getCandidatePortfolio()} target="_blank" rel="noopener noreferrer">
                <Badge className="flex items-center gap-1 bg-gray-700 hover:bg-gray-600 text-white">
                  <Github className="h-3.5 w-3.5" />
                  Portfolio
                </Badge>
              </a>
            )}
          </div>
          
          {getCandidateLocation() && (
            <div className="flex items-center gap-1.5 text-gray-300 mt-2 text-sm">
              <MapPin className="h-4 w-4 text-orange-400" />
              {getCandidateLocation()}
            </div>
          )}

          {/* Experience Level Section */}
          {data.experience_level && (
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-500/30 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-5 w-5 text-blue-400" />
                <h3 className="text-lg font-semibold text-white">Experience Level</h3>
              </div>
              
              {data.experience_level.level && (
                <div className="mb-3">
                  <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-sm font-medium">
                    {data.experience_level.level}
                  </Badge>
                </div>
              )}
              
              {data.experience_level.message && (
                <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                  {data.experience_level.message}
                </p>
              )}
              
              {data.experience_level.ai_assessment && (
                <div className="mt-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-purple-400" />
                    <span className="text-sm font-medium text-purple-300">AI Assessment</span>
                  </div>
                  <p className="text-gray-300 text-xs leading-relaxed line-clamp-4">
                    {data.experience_level.ai_assessment}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Right column: Skills, Awards, Hobbies */}
        <div className="space-y-5">
          {/* Technical Skills */}
          {getTechnicalSkills().length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-semibold text-white mb-2">
                <Code className="h-4 w-4 text-orange-400" /> 
                Technical Skills
              </div>
              <div className="flex flex-wrap gap-2">
                {renderArray(getTechnicalSkills(), (skill, i) => (
                  <Badge key={i} className="bg-gray-700 hover:bg-gray-600 text-orange-300 border border-orange-500/30">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Tools */}
          {getTools().length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-semibold text-white mb-2">
                <Wrench className="h-4 w-4 text-orange-400" /> 
                Tools & Platforms
              </div>
              <div className="flex flex-wrap gap-2">
                {renderArray(getTools(), (tool, i) => (
                  <Badge key={i} className="bg-gray-700 hover:bg-gray-600 text-blue-300 border border-blue-500/30">
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Soft Skills */}
          {getSoftSkills().length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-semibold text-white mb-2">
                <Users className="h-4 w-4 text-orange-400" /> 
                Soft Skills
              </div>
              <div className="flex flex-wrap gap-2">
                {renderArray(getSoftSkills(), (skill, i) => (
                  <Badge key={i} className="bg-gray-700 hover:bg-gray-600 text-gray-200 border border-gray-600">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Awards & Honors */}
          {data['Awards / Honors'] && data['Awards / Honors'].length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-semibold text-white mb-2">
                <Trophy className="h-4 w-4 text-orange-400" /> 
                Awards & Honors
              </div>
              <ul className="space-y-1.5">
                {renderArray(data['Awards / Honors'], (award, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                    <span className="text-orange-400">•</span>
                    <span>{award}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Hobbies & Interests */}
          {data['Hobbies / Interests'] && data['Hobbies / Interests'].length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-semibold text-white mb-2">
                <Heart className="h-4 w-4 text-orange-400" /> 
                Hobbies & Interests
              </div>
              <div className="flex flex-wrap gap-2">
                {renderArray(data['Hobbies / Interests'], (hobby, i) => (
                  <Badge key={i} className="bg-gray-700 hover:bg-gray-600 text-gray-200 border border-gray-600">
                    {hobby}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Projects Section */}
      {getProjects().length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 text-xl font-semibold text-white mb-4">
            <Briefcase className="h-5 w-5 text-orange-400" />
            Projects
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderArray(getProjects(), (project, i) => (
              <div key={i} className="border border-gray-700/50 rounded-xl bg-gray-800/30 p-5 hover:border-orange-500/30 transition-all duration-300">
                <div className="font-semibold text-lg text-white mb-1.5">
                  {project['Project Title'] || 'Untitled Project'}
                </div>
                
                {project.Description && (
                  <p className="text-gray-300 text-sm mb-3 line-clamp-3">
                    {project.Description}
                  </p>
                )}
                
                {project['Tech Stack'] && project['Tech Stack'].length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {renderArray(project['Tech Stack'], (tech, j) => (
                      <span key={j} className="text-xs bg-gray-700/50 text-orange-300 px-2.5 py-1 rounded-full border border-orange-500/20">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                
                {project.Link && (
                  <a 
                    href={project.Link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-1.5 text-sm text-orange-400 hover:text-orange-300 transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Project
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience Section */}
      {getExperience().length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 text-xl font-semibold text-white mb-4">
            <Briefcase className="h-5 w-5 text-orange-400" />
            Work Experience
          </div>
          <div className="space-y-4">
            {renderArray(getExperience(), (exp, i) => (
              <div key={i} className="border border-gray-700/50 rounded-xl bg-gray-800/30 p-5 hover:border-orange-500/30 transition-all duration-300">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
                  <div className="font-semibold text-lg text-white">
                    {exp['Job Title'] || 'Job Title'}
                  </div>
                  <div className="text-sm text-orange-400 font-medium">
                    {exp.Duration || 'Duration'}
                  </div>
                </div>
                
                <div className="text-gray-300 text-sm mb-3">
                  {exp['Company Name'] || 'Company Name'}
                </div>
                
                {exp['Key Responsibilities / Achievements'] && exp['Key Responsibilities / Achievements'].length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-200 mb-2">Key Responsibilities & Achievements:</h4>
                    <ul className="space-y-1.5">
                      {renderArray(exp['Key Responsibilities / Achievements'], (achievement, j) => (
                        <li key={j} className="flex items-start gap-2 text-gray-300 text-sm">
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
        </div>
      )}

      {/* Education Section */}
      {getEducation().length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 text-xl font-semibold text-white mb-4">
            <Trophy className="h-5 w-5 text-orange-400" />
            Education
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderArray(getEducation(), (edu, i) => (
              <div key={i} className="border border-gray-700/50 rounded-xl bg-gray-800/30 p-5 hover:border-orange-500/30 transition-all duration-300">
                <div className="font-semibold text-lg text-white mb-1.5">
                  {edu.Degree || 'Degree'}
                </div>
                
                <div className="text-gray-300 text-sm mb-2">
                  {edu['Institute Name'] || 'Institute Name'}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-orange-400">
                    {edu.Duration || 'Duration'}
                  </div>
                  {edu['CGPA / Percentage'] && (
                    <div className="text-sm text-gray-400">
                      {edu['CGPA / Percentage']}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisDataCard;

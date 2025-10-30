import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle, Eye, Brain, Award, Target, User, GraduationCap, Code, Briefcase, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useResumeAnalyses, useUploadResume, type ResumeAnalysis } from "@/hooks/useResumeAnalysis";

const ResumeAnalysis = () => {
  const { toast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<ResumeAnalysis | null>(null);
  
  const { analyses, isLoading } = useResumeAnalyses();
  const uploadResume = useUploadResume();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0]);
    }
  };

  const handleFiles = async (file: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF, DOC, or DOCX file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    try {
      await uploadResume.mutateAsync(file);
      toast({
        title: "Resume uploaded",
        description: "Your resume is being analyzed...",
      });
    } catch (error) {
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Failed to analyze resume. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderAnalysisDetails = (analysis: ResumeAnalysis) => {
    if (!analysis?.analysis_data) return null;

    const data = analysis.analysis_data;
    
    // Handle the new data structure
    if (data.candidate_info) {
      return renderNewAnalysisFormat(data);
    }
    
    // Handle legacy format
    const atsScore = data.ats_score || 0;
    const sections = data.sections || {};
    const suggestions = data.suggestions || [];
    const missingKeywords = data.missing_keywords || [];

    return (
      <div className="space-y-6">
        {/* Overall ATS Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              ATS Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-primary">{atsScore}%</div>
              <Progress value={atsScore} className="flex-1" />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {atsScore >= 80 ? 'Excellent ATS compatibility' : 
               atsScore >= 60 ? 'Good ATS compatibility' : 
               'Needs improvement for ATS systems'}
            </p>
          </CardContent>
        </Card>

        {/* Section Scores */}
        {Object.keys(sections).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Section Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(sections).map(([section, score]: [string, any]) => (
                <div key={section} className="flex items-center justify-between">
                  <span className="capitalize font-medium">{section.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <Progress value={score} className="w-24" />
                    <span className="text-sm font-medium">{score}%</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Improvement Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestions.map((suggestion: any, index: number) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5" />
                    <div>
                      <p className="font-medium">{suggestion.title}</p>
                      <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                      {suggestion.impact && (
                        <Badge variant="outline" className="mt-2">
                          Impact: {suggestion.impact}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Missing Keywords */}
        {missingKeywords.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Missing Keywords</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {missingKeywords.map((keyword: string, index: number) => (
                  <Badge key={index} variant="secondary">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderNewAnalysisFormat = (data: any) => {
    // Calculate summary statistics
    const totalExperience = data.experience ? data.experience.length : 0;
    const totalSkills = data.skills ? 
      (data.skills.technical?.length || 0) + 
      (data.skills.tools?.length || 0) + 
      (data.skills.soft_skills?.length || 0) : 0;
    const totalProjects = data.projects ? data.projects.length : 0;
    const totalEducation = data.education ? data.education.length : 0;

    return (
      <div className="space-y-6">
        {/* Summary Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Analysis Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalExperience}</div>
                <div className="text-sm text-muted-foreground">Work Experience</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalSkills}</div>
                <div className="text-sm text-muted-foreground">Total Skills</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalProjects}</div>
                <div className="text-sm text-muted-foreground">Projects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{totalEducation}</div>
                <div className="text-sm text-muted-foreground">Education</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Candidate Information */}
        {data.candidate_info && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Candidate Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-lg">{data.candidate_info.name}</h4>
                  <p className="text-muted-foreground">{data.candidate_info.email}</p>
                  <p className="text-muted-foreground">{data.candidate_info.phone}</p>
                  {data.candidate_info.location && (
                    <p className="text-muted-foreground">{data.candidate_info.location}</p>
                  )}
                </div>
                <div className="space-y-2">
                  {data.candidate_info.linkedin && (
                    <a 
                      href={data.candidate_info.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      LinkedIn Profile
                    </a>
                  )}
                  {data.candidate_info.portfolio && (
                    <a 
                      href={data.candidate_info.portfolio} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        {data.summary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Professional Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{data.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Experience Level */}
        {data.experience_level && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Experience Level Assessment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {data.experience_level.level}
                </Badge>
              </div>
              <p className="text-muted-foreground">{data.experience_level.message}</p>
              {data.experience_level.ai_assessment && (
                <div className="mt-3 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {data.experience_level.ai_assessment}
                  </p>
                  {data.experience_level.ai_assessment.length > 200 && (
                    <p className="text-xs text-muted-foreground mt-2 italic">
                      Note: Assessment appears to be truncated. Full text may be available in the downloaded data.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.experience.map((exp: any, index: number) => (
                <div key={index} className="border-l-4 border-primary pl-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2">
                    <h4 className="font-semibold text-lg">{exp["Job Title"]}</h4>
                    <span className="text-sm text-muted-foreground">{exp["Duration"]}</span>
                  </div>
                  <p className="font-medium text-primary mb-2">{exp["Company Name"]}</p>
                  {exp["Key Responsibilities / Achievements"] && (
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {exp["Key Responsibilities / Achievements"].map((achievement: string, idx: number) => (
                        <li key={idx}>{achievement}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.education.map((edu: any, index: number) => (
                <div key={index} className="flex flex-col md:flex-row md:items-center md:justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">{edu["Degree"]}</h4>
                    <p className="text-muted-foreground">{edu["Institute Name"]}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{edu["Duration"]}</p>
                    {edu["CGPA / Percentage"] && (
                      <p className="text-sm font-medium">{edu["CGPA / Percentage"]}</p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Skills */}
        {data.skills && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.skills.technical && (
                <div>
                  <h4 className="font-semibold mb-2">Technical Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.technical.map((skill: string, index: number) => (
                      <Badge key={index} variant="default">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {data.skills.tools && (
                <div>
                  <h4 className="font-semibold mb-2">Tools & Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.tools.map((tool: string, index: number) => (
                      <Badge key={index} variant="secondary">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {data.skills.soft_skills && (
                <div>
                  <h4 className="font-semibold mb-2">Soft Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.soft_skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Projects
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.projects.map((project: any, index: number) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-3">
                    <h4 className="font-semibold text-lg">{project["Project Title"]}</h4>
                    {project["Link"] && (
                      <a 
                        href={project["Link"]} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View Project
                      </a>
                    )}
                  </div>
                  <p className="text-muted-foreground mb-3">{project["Description"]}</p>
                  {project["Tech Stack"] && (
                    <div className="flex flex-wrap gap-2">
                      {project["Tech Stack"].map((tech: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Certifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.certifications.map((cert: any, index: number) => (
                <div key={index} className="p-3 border rounded-lg">
                  <h4 className="font-semibold">{cert.name || cert.title}</h4>
                  {cert.issuer && <p className="text-muted-foreground">{cert.issuer}</p>}
                  {cert.date && <p className="text-sm text-muted-foreground">{cert.date}</p>}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Raw Data Display for Debugging */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Raw Analysis Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Download Analysis Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Download Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => {
                const dataStr = JSON.stringify(data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `resume-analysis-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
            >
              Download as JSON
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {selectedAnalysis ? (
        <div>
          <Button 
            variant="outline" 
            onClick={() => setSelectedAnalysis(null)}
            className="mb-4"
          >
            ← Back to List
          </Button>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {selectedAnalysis.file_name}
              </CardTitle>
              <CardDescription>
                Analysis completed on {new Date(selectedAnalysis.created_at).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderAnalysisDetails(selectedAnalysis)}
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Resume Analysis</CardTitle>
              <CardDescription>
                Upload your resume to get AI-powered analysis and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-border'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <div className="mb-4">
                  <p className="text-lg font-medium">
                    {uploadResume.isPending ? 'Uploading...' : 'Drop your resume here or click to browse'}
                  </p>
                  <p className="text-sm text-muted-foreground">Supports PDF, DOC, DOCX (Max 5MB)</p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => e.target.files && handleFiles(e.target.files[0])}
                  className="hidden"
                  id="resume-upload"
                  disabled={uploadResume.isPending}
                />
                <Button
                  disabled={uploadResume.isPending}
                  onClick={() => document.getElementById('resume-upload')?.click()}
                >
                  {uploadResume.isPending ? 'Uploading...' : 'Choose File'}
                </Button>
                {uploadResume.isPending && (
                  <div className="mt-4">
                    <Progress value={50} className="w-full" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p>Loading analysis history...</p>
              </CardContent>
            </Card>
          ) : analyses.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Analysis History</CardTitle>
                <CardDescription>
                  Your resume analysis results
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyses.map((analysis) => (
                  <div
                    key={analysis.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{analysis.file_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(analysis.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(analysis.analysis_status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(analysis.analysis_status)}
                          {analysis.analysis_status}
                        </div>
                      </Badge>
                      {analysis.analysis_status === 'completed' && analysis.analysis_data && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedAnalysis(analysis)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Analysis
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No resume analyses yet</p>
                <p className="text-muted-foreground">Upload your first resume to get started</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default ResumeAnalysis;

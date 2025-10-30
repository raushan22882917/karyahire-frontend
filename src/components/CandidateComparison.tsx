import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Trophy, 
  Star, 
  TrendingUp, 
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  ExternalLink,
  GraduationCap,
  Briefcase,
  Code,
  Award,
  Users,
  Calendar,
  Target,
  Lightbulb,
  Download,
  Eye,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
// Define candidate interface locally
interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  match_score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string;
  experience: Array<{
    company: string;
    position: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  skills: {
    technical: string[];
    soft: string[];
  };
}

interface CandidateComparisonProps {
  candidates: Candidate[];
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
  isLoading?: boolean;
}

const CandidateComparison: React.FC<CandidateComparisonProps> = ({
  candidates,
  jobDescription,
  jobTitle,
  companyName,
  isLoading = false
}) => {
  const [expandedCandidate, setExpandedCandidate] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'ranking' | 'match_score' | 'name'>('ranking');

  const completedCandidates = candidates.filter(c => c.analysis_status === 'completed');
  const failedCandidates = candidates.filter(c => c.analysis_status === 'failed');
  const processingCandidates = candidates.filter(c => c.analysis_status === 'processing');

  const sortedCandidates = [...completedCandidates].sort((a, b) => {
    switch (sortBy) {
      case 'match_score':
        return (b.match_score || 0) - (a.match_score || 0);
      case 'name':
        return (a.candidate_name || a.file_name).localeCompare(b.candidate_name || b.file_name);
      case 'ranking':
      default:
        return (a.ranking || 999) - (b.ranking || 999);
    }
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    if (score >= 40) return 'bg-orange-100';
    return 'bg-red-100';
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Trophy className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Trophy className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-sm font-medium">#{rank}</span>;
    }
  };

  const toggleExpanded = (candidateId: string) => {
    setExpandedCandidate(expandedCandidate === candidateId ? null : candidateId);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading candidate analysis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-white">Candidate Analysis Results</h1>
        <div className="flex items-center justify-center gap-4 text-muted-foreground">
          {jobTitle && <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" /> {jobTitle}</span>}
          {companyName && <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {companyName}</span>}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-black/60 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{completedCandidates.length}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card className="bg-black/60 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{processingCandidates.length}</div>
            <div className="text-sm text-muted-foreground">Processing</div>
          </CardContent>
        </Card>
        <Card className="bg-black/60 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-400">{failedCandidates.length}</div>
            <div className="text-sm text-muted-foreground">Failed</div>
          </CardContent>
        </Card>
        <Card className="bg-black/60 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-400">{candidates.length}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </CardContent>
        </Card>
      </div>

      {/* Sort Controls */}
      <Card className="bg-black/60 border-orange-500/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-white">Sort by:</span>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'ranking' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('ranking')}
                  className={sortBy === 'ranking' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-black/60 border-orange-500/30 text-white hover:bg-orange-500/10'}
                >
                  Ranking
                </Button>
                <Button
                  variant={sortBy === 'match_score' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('match_score')}
                  className={sortBy === 'match_score' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-black/60 border-orange-500/30 text-white hover:bg-orange-500/10'}
                >
                  Match Score
                </Button>
                <Button
                  variant={sortBy === 'name' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('name')}
                  className={sortBy === 'name' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-black/60 border-orange-500/30 text-white hover:bg-orange-500/10'}
                >
                  Name
                </Button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {completedCandidates.length} candidates analyzed
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Failed Candidates Alert */}
      {failedCandidates.length > 0 && (
        <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
          <AlertCircle className="h-4 w-4 text-red-400" />
          <AlertDescription className="text-red-300">
            {failedCandidates.length} candidate(s) failed to process. Please check the file formats and try again.
          </AlertDescription>
        </Alert>
      )}

      {/* Candidates List */}
      <div className="space-y-4">
        {sortedCandidates.map((candidate) => (
          <Card key={candidate.id} className="overflow-hidden bg-black/60 border-orange-500/30">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getRankIcon(candidate.ranking || 0)}
                    <div>
                      <CardTitle className="text-lg text-white">
                        {candidate.candidate_name || candidate.file_name}
                      </CardTitle>
                      {candidate.candidate_email && (
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Mail className="h-3 w-3" />
                          {candidate.candidate_email}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getScoreColor(candidate.match_score || 0)}`}>
                      {candidate.match_score?.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Match Score</div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleExpanded(candidate.id)}
                    className="bg-black/60 border-orange-500/30 text-white hover:bg-orange-500/10"
                  >
                    {expandedCandidate === candidate.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              {/* Match Score Progress */}
              <div className="mt-3">
                <Progress 
                  value={candidate.match_score || 0} 
                  className="h-2"
                />
              </div>
            </CardHeader>

            {/* Quick Stats */}
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {candidate.analysis_data?.experience && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-white">{candidate.analysis_data.experience.length}</div>
                    <div className="text-sm text-muted-foreground">Experience</div>
                  </div>
                )}
                {candidate.analysis_data?.education && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-white">{candidate.analysis_data.education.length}</div>
                    <div className="text-sm text-muted-foreground">Education</div>
                  </div>
                )}
                {candidate.analysis_data?.skills && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-white">
                      {candidate.analysis_data.skills.technical?.length + 
                       candidate.analysis_data.skills.tools?.length + 
                       candidate.analysis_data.skills.soft_skills?.length || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Skills</div>
                  </div>
                )}
                {candidate.analysis_data?.projects && (
                  <div className="text-center">
                    <div className="text-lg font-semibold text-white">{candidate.analysis_data.projects.length}</div>
                    <div className="text-sm text-muted-foreground">Projects</div>
                  </div>
                )}
              </div>

              {/* Strengths and Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {candidate.strengths && candidate.strengths.length > 0 && (
                  <div>
                    <h4 className="font-medium text-green-400 mb-2 flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      Strengths
                    </h4>
                    <ul className="space-y-1">
                      {candidate.strengths.slice(0, 3).map((strength, index) => (
                        <li key={index} className="text-sm flex items-start gap-2 text-white">
                          <CheckCircle className="h-3 w-3 text-green-400 mt-0.5 flex-shrink-0" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {candidate.weaknesses && candidate.weaknesses.length > 0 && (
                  <div>
                    <h4 className="font-medium text-red-400 mb-2 flex items-center gap-1">
                      <TrendingDown className="h-4 w-4" />
                      Areas for Improvement
                    </h4>
                    <ul className="space-y-1">
                      {candidate.weaknesses.slice(0, 3).map((weakness, index) => (
                        <li key={index} className="text-sm flex items-start gap-2 text-white">
                          <XCircle className="h-3 w-3 text-red-400 mt-0.5 flex-shrink-0" />
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Recommendation */}
              {candidate.recommendations && (
                <div className="bg-orange-500/10 p-3 rounded-lg border border-orange-500/30">
                  <h4 className="font-medium text-orange-400 mb-1 flex items-center gap-1">
                    <Lightbulb className="h-4 w-4" />
                    Recommendation
                  </h4>
                  <p className="text-sm text-orange-300">{candidate.recommendations}</p>
                </div>
              )}

              {/* Expanded Details */}
              {expandedCandidate === candidate.id && candidate.analysis_data && (
                <div className="mt-6 pt-6 border-t border-orange-500/30">
                  <Tabs defaultValue="experience" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 bg-black/60 border-orange-500/30">
                      <TabsTrigger value="experience" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">Experience</TabsTrigger>
                      <TabsTrigger value="education" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">Education</TabsTrigger>
                      <TabsTrigger value="skills" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">Skills</TabsTrigger>
                      <TabsTrigger value="projects" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">Projects</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="experience" className="mt-4">
                      {candidate.analysis_data.experience?.map((exp: any, index: number) => (
                        <div key={index} className="mb-4 p-3 border border-orange-500/30 rounded-lg bg-black/40">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-white">{exp["Job Title"]}</h4>
                            <Badge variant="outline" className="border-orange-500/30 text-orange-400">{exp["Duration"]}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{exp["Company Name"]}</p>
                          {exp["Key Responsibilities / Achievements"] && (
                            <ul className="text-sm space-y-1">
                              {exp["Key Responsibilities / Achievements"].map((item: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-white">
                                  <span className="text-orange-400 mt-1">•</span>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </TabsContent>
                    
                    <TabsContent value="education" className="mt-4">
                      {candidate.analysis_data.education?.map((edu: any, index: number) => (
                        <div key={index} className="mb-4 p-3 border border-orange-500/30 rounded-lg bg-black/40">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-white">{edu["Degree"]}</h4>
                            <Badge variant="outline" className="border-orange-500/30 text-orange-400">{edu["Duration"]}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{edu["Institute Name"]}</p>
                          {edu["CGPA / Percentage"] && (
                            <p className="text-sm font-medium text-orange-400 mt-1">
                              {edu["CGPA / Percentage"]}
                            </p>
                          )}
                        </div>
                      ))}
                    </TabsContent>
                    
                    <TabsContent value="skills" className="mt-4">
                      <div className="space-y-4">
                        {candidate.analysis_data.skills?.technical && (
                          <div>
                            <h4 className="font-medium mb-2 text-white">Technical Skills</h4>
                            <div className="flex flex-wrap gap-2">
                              {candidate.analysis_data.skills.technical.map((skill: string, index: number) => (
                                <Badge key={index} variant="secondary" className="bg-orange-500/20 text-orange-300">{skill}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {candidate.analysis_data.skills?.tools && (
                          <div>
                            <h4 className="font-medium mb-2 text-white">Tools & Technologies</h4>
                            <div className="flex flex-wrap gap-2">
                              {candidate.analysis_data.skills.tools.map((tool: string, index: number) => (
                                <Badge key={index} variant="outline" className="border-orange-500/30 text-orange-400">{tool}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {candidate.analysis_data.skills?.soft_skills && (
                          <div>
                            <h4 className="font-medium mb-2 text-white">Soft Skills</h4>
                            <div className="flex flex-wrap gap-2">
                              {candidate.analysis_data.skills.soft_skills.map((skill: string, index: number) => (
                                <Badge key={index} variant="default" className="bg-orange-500 text-white">{skill}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="projects" className="mt-4">
                      {candidate.analysis_data.projects?.map((project: any, index: number) => (
                        <div key={index} className="mb-4 p-3 border border-orange-500/30 rounded-lg bg-black/40">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-white">{project["Project Title"]}</h4>
                            {project["Link"] && (
                              <Button variant="outline" size="sm" asChild className="bg-black/60 border-orange-500/30 text-white hover:bg-orange-500/10">
                                <a href={project["Link"]} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  View
                                </a>
                              </Button>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{project["Description"]}</p>
                          {project["Tech Stack"] && (
                            <div className="flex flex-wrap gap-1">
                              {project["Tech Stack"].map((tech: string, i: number) => (
                                <Badge key={i} variant="secondary" className="text-xs bg-orange-500/20 text-orange-300">{tech}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* No Results */}
      {completedCandidates.length === 0 && !isLoading && (
        <Card className="bg-black/60 border-orange-500/30">
          <CardContent className="p-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2 text-white">No Analysis Results Yet</h3>
            <p className="text-muted-foreground">
              Analysis is still in progress or no candidates have been processed successfully.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CandidateComparison;

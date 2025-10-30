import React, { useState, useMemo } from "react";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAllJobs } from "@/hooks/useAllJobs";
import { useJobApplicants } from "@/hooks/useJobApplicants";
import { supabase } from "@/integrations/supabase/client";
import { getAIComparison } from "@/lib/aiCompare";
import { CandidateInsightCard } from "@/components/CandidateInsightCard";
import { RecruiterPageHeader } from "@/components/recruiter/RecruiterPageHeader";
import { BrainCircuit, Users, TrendingUp, FileText, ExternalLink } from "lucide-react";


export default function AIInsights() {
  const { data: jobs = [], isLoading: jobsLoading } = useAllJobs();
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const { data: applicants = [], isLoading: applicantsLoading } = useJobApplicants(selectedJobId);
  const [resumeAnalyses, setResumeAnalyses] = React.useState<Record<string, any>>({});
  const [aiComparisons, setAiComparisons] = React.useState<Record<string, any>>({});
  const [aiLoading, setAiLoading] = React.useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = React.useState("profile-details");
  const [avatarUrls, setAvatarUrls] = React.useState<Record<string, string>>({});

  // Memoized applicant user IDs string for stable effect dependency
  const applicantUserIds = React.useMemo(
    () => applicants.map(a => a.user_id).filter(Boolean).join(','),
    [applicants]
  );

  // Fetch resume analysis for all applicants when applicants change
  React.useEffect(() => {
    if (!applicants || applicants.length === 0) {
      setResumeAnalyses({});
      return;
    }
    let cancelled = false;
    (async () => {
      const analyses: Record<string, any> = {};
      await Promise.all(
        applicants.map(async (app) => {
          if (!app.user_id) return;
          const { data } = await supabase
            .from("resume_analyses")
            .select("*")
            .eq("user_id", app.user_id)
            .eq("analysis_status", "completed")
            .order("created_at", { ascending: false })
            .limit(1);
          if (!cancelled && data && data.length > 0) {
            analyses[app.user_id] = data[0];
          }
        })
      );
      if (!cancelled) setResumeAnalyses(analyses);
    })();
    return () => {
      cancelled = true;
    };
  }, [applicantUserIds]);

  // Fetch avatar images for applicants
  React.useEffect(() => {
    if (!applicants || applicants.length === 0) {
      setAvatarUrls({});
      return;
    }
    let cancelled = false;
    (async () => {
      const urls: Record<string, string> = {};
      await Promise.all(
        applicants.map(async (app) => {
          const userId = app.user_id;
          const avatarPath = app.profiles?.avatar_url;
          if (userId && avatarPath) {
            const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(avatarPath);
            if (!cancelled && publicUrlData?.publicUrl) {
              urls[userId] = publicUrlData.publicUrl;
            }
          }
        })
      );
      if (!cancelled) setAvatarUrls(urls);
    })();
    return () => {
      cancelled = true;
    };
  }, [applicants]);

  // Helper to trigger AI comparison for an applicant
  const handleAICompare = async (applicant: any, job: any, resume: any) => {
    if (!applicant?.user_id || !job || !resume) return;
    const cacheKey = `${applicant.user_id}_${job.id}`;
    if (aiComparisons[cacheKey] || aiLoading[cacheKey]) return;
    setAiLoading((prev) => ({ ...prev, [cacheKey]: true }));
    try {
      const aiResult = await getAIComparison({ job, resumeAnalysis: resume.analysis_data });
      setAiComparisons((prev) => ({ ...prev, [cacheKey]: aiResult }));
    } catch (e) {
      setAiComparisons((prev) => ({ ...prev, [cacheKey]: { error: "AI comparison failed" } }));
    } finally {
      setAiLoading((prev) => ({ ...prev, [cacheKey]: false }));
    }
  };

  // When Comparison tab is active, trigger AI comparison for all applicants
  React.useEffect(() => {
    if (activeTab !== "comparison-analysis" || !selectedJobId || applicants.length === 0) return;
    const job = jobs.find((j) => j.id === selectedJobId);
    applicants.forEach((c) => {
      const resume = resumeAnalyses[c.user_id ?? ""];
      if (job && resume && resume.analysis_data) {
        handleAICompare(c, job, resume);
      }
    });
    // eslint-disable-next-line
  }, [activeTab, selectedJobId, applicants, resumeAnalyses]);

  // Memo for job options
  const jobOptions = useMemo(() => {
    return jobs.map((job) => ({
      value: job.id,
      label: job.title,
    }));
  }, [jobs]);



  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <RecruiterSidebar />
        <SidebarInset className="flex-1">
          <div className="p-6 max-w-7xl mx-auto">
            <RecruiterPageHeader
              title="AI Insights"
              description="Auto-generated candidate suggestions based on job description matching and skill-based recommendations"
            >
              <Button
                variant="outline"
                onClick={() => (window.location.href = "/recruiter-dashboard")}
              >
                Back to Dashboard
              </Button>
            </RecruiterPageHeader>

            {/* Job Selection Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5" />
                  Select Job Position
                </CardTitle>
                <CardDescription>
                  Choose a job posting to analyze candidate matches and generate insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedJobId} onValueChange={setSelectedJobId} disabled={jobsLoading}>
                  <SelectTrigger className="w-full max-w-md">
                    <SelectValue placeholder="-- Select a job posting --" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobOptions.map((job) => (
                      <SelectItem key={job.value} value={job.value}>
                        {job.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
            <Tabs defaultValue="profile-details" onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="profile-details" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Profile Analysis
                </TabsTrigger>
                <TabsTrigger value="comparison-analysis" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  AI Comparison
                </TabsTrigger>
              </TabsList>
              <TabsContent value="profile-details" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Top Matching Profiles
                    </CardTitle>
                    <CardDescription>
                      Candidates ranked by job match and skills compatibility
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {applicantsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        <span className="ml-2">Loading applicants...</span>
                      </div>
                    ) : !selectedJobId ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Please select a job to view applicants.
                      </div>
                    ) : applicants.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No applicants found for this job.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {applicants.map((profile) => {
                          const resume = resumeAnalyses[profile.user_id ?? ""];
                          const skillsMatch = profile.skill_match_percentage ?? resume?.analysis_data?.skills_match ?? 0;
                          const experience = resume?.analysis_data?.work_experience?.total_experience_years
                            ? `${resume.analysis_data.work_experience.total_experience_years} years`
                            : resume?.analysis_data?.experience?.length
                            ? `${resume.analysis_data.experience.length} roles`
                            : "Not specified";
                          
                          return (
                            <Card key={profile.user_id} className="hover:shadow-md transition-shadow">
                              <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12">
                                      <AvatarImage 
                                        src={avatarUrls[profile.user_id ?? ""]} 
                                        alt={profile.profiles?.full_name || "avatar"} 
                                      />
                                      <AvatarFallback>
                                        {profile.profiles?.full_name?.charAt(0)?.toUpperCase() || "?"}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <h3 className="font-semibold text-lg">
                                        {profile.profiles?.full_name || "Unknown"}
                                      </h3>
                                      <p className="text-muted-foreground">
                                        {experience} experience
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-center">
                                      <div className="text-sm text-muted-foreground">Job Match</div>
                                      <Badge variant="secondary" className="text-primary font-bold">
                                        {profile.skill_match_percentage ?? 0}%
                                      </Badge>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-sm text-muted-foreground">Skills Match</div>
                                      <Badge variant="secondary" className="text-green-600 font-bold">
                                        {skillsMatch}%
                                      </Badge>
                                    </div>
                                    <div className="flex gap-2">
                                      {resume?.file_url && (
                                        <Button size="sm" variant="outline" asChild>
                                          <a 
                                            href={resume.file_url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1"
                                          >
                                            <FileText className="h-4 w-4" />
                                            Resume
                                            <ExternalLink className="h-3 w-3" />
                                          </a>
                                        </Button>
                                      )}
                                      <Button size="sm">
                                        View Profile
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="comparison-analysis" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      AI-Powered Candidate Comparison
                    </CardTitle>
                    <CardDescription>
                      Detailed analysis of candidate strengths and gaps using artificial intelligence
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {applicantsLoading || !selectedJobId ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Select a job to view candidate comparison.
                      </div>
                    ) : applicants.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No applicants found for this job.
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {applicants.map((c) => {
                        const resume = resumeAnalyses[c.user_id ?? ""];
                        const job = jobs.find((j) => j.id === selectedJobId);
                        const cacheKey = `${c.user_id}_${selectedJobId}`;
                        const aiResult = aiComparisons[cacheKey];
                        const loading = aiLoading[cacheKey];
                        // Prepare values for the card
                        const jobRequirements = job?.requirements || job?.description || "N/A";
                        const skills = resume?.analysis_data?.skills_summary || resume?.analysis_data?.skills?.join(", ") || "N/A";
                        const strengths = loading ? "Generating AI comparison..." : (Array.isArray(aiResult?.strengths) ? aiResult.strengths.join(", ") : aiResult?.strengths) || "-";
                        const gaps = loading ? "Generating AI comparison..." : (Array.isArray(aiResult?.gaps) ? aiResult.gaps.join(", ") : aiResult?.gaps) || "None identified";
                        const summary = aiResult?.summary || "";
                          return (
                            <CandidateInsightCard
                              key={c.user_id}
                              name={c.profiles?.full_name || "Unknown"}
                              title={c.job?.title || job?.title || "Candidate"}
                              avatarUrl={avatarUrls[c.user_id ?? ""]}
                              jobRequirements={jobRequirements}
                              skills={skills}
                              strengths={strengths + (summary ? `, ${summary}` : "")}
                              gaps={gaps}
                              onViewProfile={() => {}}
                            />
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
} 
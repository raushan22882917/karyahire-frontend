import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Briefcase,
  Crown
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSkillMatch, calculateSkillMatch } from '@/hooks/useSkillMatch';
import JobCard from '@/components/cards/JobCard';
import InternshipCard from '@/components/cards/InternshipCard';
import RemoteJobCard from '@/components/cards/RemoteJobCard';
import { Job, Internship, RemoteJob } from '@/types/job';

interface JobWithMatch {
  id: string;
  job_category: 'jobs' | 'internship' | 'remote';
  skill_match_percentage: number;
  data: Job | Internship | RemoteJob;
}

const AutoApplyTab = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const { data: userSkills = [] } = useSkillMatch();
  const [allJobs, setAllJobs] = useState<JobWithMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  const [applying, setApplying] = useState(false);
  const [userApplications, setUserApplications] = useState<Set<string>>(new Set());
  const [hasSubscription, setHasSubscription] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(true);
  const [freeAutoApplyCount, setFreeAutoApplyCount] = useState(0);

  // Fetch all active jobs with skill matching
  useEffect(() => {
    if (userSkills && userSkills.length > 0) {
      const initializeData = async () => {
        await checkSubscriptionStatus();
        const applications = await fetchUserApplications();
        await fetchAllJobs(applications);
      };
      initializeData();
    } else {
      setLoading(false);
      setCheckingSubscription(false);
    }
  }, [userSkills]);

  // Fetch user's existing applications
  const fetchUserApplications = async () => {
    if (!user?.id) return new Set<string>();
    
    try {
      const { data: applications, error } = await supabase
        .from('applications')
        .select('job_id, job_category')
        .eq('user_id', user.id);

      if (!error && applications) {
        const appliedJobIds = new Set(applications.map(app => app.job_id));
        setUserApplications(appliedJobIds);
        return appliedJobIds;
      }
      return new Set<string>();
    } catch (error) {
      console.error('Error fetching user applications:', error);
      return new Set<string>();
    }
  };

  // Check user subscription status
  const checkSubscriptionStatus = async () => {
    if (!user?.id) return;
    
    try {
      setCheckingSubscription(true);
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('subscription_status, subscription_end_date, auto_apply_count')
        .eq('id', user.id)
        .single();

      if (!error && profile) {
        const now = new Date();
        const endDate = profile.subscription_end_date ? new Date(profile.subscription_end_date) : null;
        
        // Check if subscription is active (status is 'active' and not expired)
        const isActive = profile.subscription_status === 'active' && 
                        endDate && 
                        endDate > now;
        
        setHasSubscription(isActive);
        
        // Set auto-apply count (default to 0 if not set)
        setFreeAutoApplyCount(profile.auto_apply_count || 0);
      } else {
        setHasSubscription(false);
        setFreeAutoApplyCount(0);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
      setHasSubscription(false);
      setFreeAutoApplyCount(0);
    } finally {
      setCheckingSubscription(false);
    }
  };

  const fetchAllJobs = async (userApplicationsSet: Set<string>) => {
    try {
      setLoading(true);
      const jobsWithMatch: JobWithMatch[] = [];

      // Fetch regular jobs
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies (
            name,
            logo_url
          )
        `)
        .eq('is_active', true)
        .order('posted_date', { ascending: false });

      if (!jobsError && jobsData) {
        jobsData.forEach(job => {
          // Skip if user has already applied to this job
          if (userApplicationsSet.has(job.id)) return;
          
          const matchPercentage = calculateSkillMatch(userSkills, job.skills_required || []);
          // Only show jobs with 80%+ skill match
          if (matchPercentage > 80) {
            // Transform database data to match Job type
            const transformedJob: Job = {
              ...job,
              companies: job.companies,
              recruiter_profile: null,
              education_required: job.education_required || null,
              deadline: job.deadline || null,
              requirements: job.requirements || null,
              benefits: job.benefits || null,
              company_id: job.company_id || null,
              created_at: job.created_at || null
            };
            
            jobsWithMatch.push({
              id: job.id,
              job_category: 'jobs',
              skill_match_percentage: matchPercentage,
              data: transformedJob
            });
          }
        });
      }

      // Fetch internships
      const { data: internshipsData, error: internshipsError } = await supabase
        .from('internship')
        .select(`
          *,
          companies (
            name,
            logo_url
          )
        `)
        .eq('is_active', true)
        .order('posted_date', { ascending: false });

      if (!internshipsError && internshipsData) {
        internshipsData.forEach(internship => {
          // Skip if user has already applied to this internship
          if (userApplicationsSet.has(internship.id)) return;
          
          const matchPercentage = calculateSkillMatch(userSkills, internship.skills_required || []);
          // Only show internships with 80%+ skill match
          if (matchPercentage > 80) {
            // Transform database data to match Internship type
            const transformedInternship: Internship = {
              ...internship,
              companies: internship.companies,
              recruiter_profile: null,
              education_required: internship.education_required || null,
              deadline: internship.deadline || null,
              requirements: internship.requirements || null,
              benefits: internship.benefits || null,
              company_id: internship.company_id || null,
              created_at: internship.created_at || null,
              duration: internship.duration || null,
              stipend: internship.stipend || null,
              salary_min: null,
              salary_max: null,
              salary_type: null
            };
            
            jobsWithMatch.push({
              id: internship.id,
              job_category: 'internship',
              skill_match_percentage: matchPercentage,
              data: transformedInternship
            });
          }
        });
      }

      // Fetch remote jobs
      const { data: remoteJobsData, error: remoteJobsError } = await supabase
        .from('remote')
        .select(`
          *,
          companies (
            name,
            logo_url
          )
        `)
        .eq('is_active', true)
        .order('posted_date', { ascending: false });

      if (!remoteJobsError && remoteJobsData) {
        remoteJobsData.forEach(remoteJob => {
          // Skip if user has already applied to this remote job
          if (userApplicationsSet.has(remoteJob.id)) return;
          
          const matchPercentage = calculateSkillMatch(userSkills, remoteJob.skills_required || []);
          // Only show remote jobs with 80%+ skill match
          if (matchPercentage > 80) {
            // Transform database data to match RemoteJob type
            const transformedRemoteJob: RemoteJob = {
              ...remoteJob,
              companies: remoteJob.companies,
              recruiter_profile: null,
              education_required: remoteJob.education_required || null,
              deadline: remoteJob.deadline || null,
              requirements: remoteJob.requirements || null,
              benefits: remoteJob.benefits || null,
              company_id: remoteJob.company_id || null,
              created_at: remoteJob.created_at || null,
              is_remote: remoteJob.is_remote || true,
              timezone: remoteJob.timezone || null
            };
            
            jobsWithMatch.push({
              id: remoteJob.id,
              job_category: 'remote',
              skill_match_percentage: matchPercentage,
              data: transformedRemoteJob
            });
          }
        });
      }

      // Sort by skill match percentage (highest first)
      jobsWithMatch.sort((a, b) => b.skill_match_percentage - a.skill_match_percentage);
      
      setAllJobs(jobsWithMatch);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast({
        title: "Error",
        description: "Failed to fetch jobs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle job selection
  const toggleJobSelection = (jobId: string) => {
    const newSelection = new Set(selectedJobs);
    if (newSelection.has(jobId)) {
      newSelection.delete(jobId);
    } else {
      newSelection.add(jobId);
    }
    setSelectedJobs(newSelection);
  };

  // Select all jobs
  const selectAllJobs = () => {
    setSelectedJobs(new Set(allJobs.map(job => job.id)));
  };

  // Deselect all jobs
  const deselectAllJobs = () => {
    setSelectedJobs(new Set());
  };

  // Auto apply to selected jobs
  const handleAutoApply = async () => {
    if (selectedJobs.size === 0) {
      toast({
        title: "No Jobs Selected",
        description: "Please select at least one job to apply to",
        variant: "destructive",
      });
      return;
    }

    // Check if user has auto-apply attempts or subscription
    if (!hasSubscription && freeAutoApplyCount === 0) {
      toast({
        title: "No Auto-Applies Available",
        description: "Please purchase auto-apply attempts to use this feature.",
        variant: "destructive",
      });
      return;
    }

    setApplying(true);
    try {
      const applications = Array.from(selectedJobs).map(jobId => {
        const selectedJob = allJobs.find(job => job.id === jobId);
        if (!selectedJob) return null;
        
        return {
          user_id: user?.id,
          job_id: jobId,
          status: 'applied',
          applied_at: new Date().toISOString(),
          job_category: selectedJob.job_category,
          skill_match_percentage: selectedJob.skill_match_percentage
        };
      }).filter(Boolean);

      const { error } = await supabase
        .from('applications')
        .insert(applications);

      if (error) throw error;

      // Update auto-apply count if user doesn't have subscription
      if (!hasSubscription) {
        const newCount = Math.max(0, freeAutoApplyCount - selectedJobs.size);
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ auto_apply_count: newCount })
          .eq('id', user?.id);

        if (!updateError) {
          setFreeAutoApplyCount(newCount);
        }
      }

      toast({
        title: "Success!",
        description: `Applied to ${selectedJobs.size} job${selectedJobs.size > 1 ? 's' : ''}`,
      });

      // Clear selection after successful application
      setSelectedJobs(new Set());
      
      // Refresh applications and jobs to show updated status
      const updatedApplications = await fetchUserApplications();
      const newApplications = new Set([...updatedApplications, ...Array.from(selectedJobs)]);
      await fetchAllJobs(newApplications);
    } catch (error) {
      console.error('Error applying to jobs:', error);
      toast({
        title: "Error",
        description: "Failed to apply to some jobs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setApplying(false);
    }
  };

  // Check if user has already applied to a job
  const hasApplied = (jobId: string) => {
    return userApplications.has(jobId);
  };

  const renderJobCard = (jobWithMatch: JobWithMatch) => {
    const { job_category, skill_match_percentage, data } = jobWithMatch;
    const isSelected = selectedJobs.has(jobWithMatch.id);

    const commonProps = {
      matchPercentage: skill_match_percentage,
      showApplyButton: false, // We'll handle application through our own logic
      autoApplyFromDashboard: false,
      alreadyApplied: hasApplied(jobWithMatch.id),
      className: `transition-all duration-200 ${
        isSelected 
          ? 'ring-2 ring-green-500 ring-offset-2 ring-offset-gray-900' 
          : ''
      }`
    };

    switch (job_category) {
      case 'jobs':
        return (
          <div key={jobWithMatch.id} className="relative">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleJobSelection(jobWithMatch.id)}
              disabled={!hasSubscription && freeAutoApplyCount === 0}
              className="absolute top-4 left-4 z-20 w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500 focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <JobCard job={data as Job} {...commonProps} />
          </div>
        );
      case 'internship':
        return (
          <div key={jobWithMatch.id} className="relative">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleJobSelection(jobWithMatch.id)}
              disabled={!hasSubscription && freeAutoApplyCount === 0}
              className="absolute top-4 left-4 z-20 w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500 focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <InternshipCard internship={data as Internship} {...commonProps} />
          </div>
        );
      case 'remote':
        return (
          <div key={jobWithMatch.id} className="relative">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => toggleJobSelection(jobWithMatch.id)}
              disabled={!hasSubscription && freeAutoApplyCount === 0}
              className="absolute top-4 left-4 z-20 w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-500 focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <RemoteJobCard job={data as RemoteJob} {...commonProps} />
          </div>
        );
      default:
        return null;
    }
  };

  if (!userSkills || userSkills.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No Skills Found</h3>
          <p className="text-gray-400">Please upload your resume or add skills to your profile to see job matches.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Zap className="h-12 w-12 text-green-400" />
          <h1 className="text-4xl font-bold text-white">Auto Apply to Jobs</h1>
        </div>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Automatically apply to multiple jobs that match your skills with 80%+ skill match. 
          Select the jobs you're interested in and apply to all of them at once.
        </p>
      </div>

      {/* Subscription Notice */}
      {!checkingSubscription && !hasSubscription && (
        <Card className="bg-yellow-900/20 backdrop-blur-sm border border-yellow-600/50 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-yellow-200">
              <Crown className="h-6 w-6 text-yellow-400" />
              <div>
                <h3 className="font-semibold">Premium Feature</h3>
                <p className="text-sm text-yellow-300">
                  {freeAutoApplyCount > 0 
                    ? `You have ${freeAutoApplyCount} auto-apply attempt${freeAutoApplyCount !== 1 ? 's' : ''} remaining. Purchase more for unlimited auto-apply.`
                    : "Auto-apply functionality requires purchasing auto-apply attempts. Get started with our affordable packs."
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats and Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">{allJobs.length}</div>
            <div className="text-gray-400">High-Match Jobs (80%+)</div>
            <div className="text-xs text-gray-500 mt-1">Excluding already applied</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">{selectedJobs.size}</div>
            <div className="text-gray-400">Selected Jobs</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50">
          <CardContent className="p-6 text-center">
            {checkingSubscription ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-600 rounded mb-2"></div>
                <div className="h-4 bg-gray-600 rounded"></div>
              </div>
            ) : hasSubscription ? (
              <Button
                onClick={handleAutoApply}
                disabled={selectedJobs.size === 0 || applying}
                className="w-full bg-green-500 hover:bg-green-600 text-white"
              >
                {applying ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Applying...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Apply to {selectedJobs.size} Job{selectedJobs.size !== 1 ? 's' : ''}
                  </>
                )}
              </Button>
            ) : freeAutoApplyCount > 0 ? (
              <div className="space-y-2">
                <div className="text-sm text-green-400">Auto-Apply Available</div>
                <Button
                  onClick={handleAutoApply}
                  disabled={selectedJobs.size === 0 || applying}
                  className="w-full bg-green-500 hover:bg-green-600 text-white"
                >
                  {applying ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Applying...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Apply to {selectedJobs.size} Job{selectedJobs.size !== 1 ? 's' : ''} ({freeAutoApplyCount} left)
                    </>
                  )}
                </Button>
                <div className="text-xs text-gray-400">
                  {freeAutoApplyCount} attempt{freeAutoApplyCount !== 1 ? 's' : ''} remaining
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-sm text-gray-400">No Auto-Applies Available</div>
                <Button
                  disabled
                  className="w-full bg-gray-600 text-gray-300 cursor-not-allowed"
                >
                  <Crown className="h-4 w-4 mr-2" />
                  Purchase Auto-Applies
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Selection Actions */}
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 mb-6">
        <CardContent className="p-6">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={selectAllJobs}
              disabled={!hasSubscription && freeAutoApplyCount === 0}
              className="border-gray-600 text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={deselectAllJobs}
              disabled={!hasSubscription && freeAutoApplyCount === 0}
              className="border-gray-600 text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Deselect All
            </Button>
          </div>
          {!hasSubscription && freeAutoApplyCount === 0 && (
            <p className="text-xs text-gray-500 mt-2 text-center">
              Purchase auto-apply attempts to select and apply to jobs
            </p>
          )}
          {!hasSubscription && freeAutoApplyCount > 0 && (
            <p className="text-xs text-green-500 mt-2 text-center">
              {freeAutoApplyCount} auto-apply attempt{freeAutoApplyCount !== 1 ? 's' : ''} available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Jobs List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading high-match jobs...</p>
        </div>
      ) : allJobs.length === 0 ? (
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50">
          <CardContent className="p-12 text-center">
            <Briefcase className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-300 mb-2">No High-Match Jobs Found</h3>
            <p className="text-gray-400">No jobs found with 80%+ skill match. You may have already applied to all available high-match positions.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {allJobs.map((jobWithMatch) => renderJobCard(jobWithMatch))}
        </div>
      )}
    </div>
  );
};

export default AutoApplyTab;

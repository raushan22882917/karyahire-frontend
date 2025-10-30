
import React from "react";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Briefcase,
  CheckCircle,
  Crown,
  FileText
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useRecruiterJobs, useRecruiterStats } from "@/hooks/useRecruiterData";
import { useSubscription } from "@/hooks/useSubscription";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RecruiterLayout } from "@/components/recruiter/RecruiterLayout";
import RecruiterFooter from "@/components/RecruiterFooter";

// Skeleton Loader Component
const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-2">
            <Skeleton className="h-6 w-24 mb-2" />
            <Skeleton className="h-4 w-16" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mx-auto" />
          </CardContent>
        </Card>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 bg-gray-900 border-gray-800">
        <CardHeader>
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
          </div>
        </CardHeader>
      </Card>
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <Skeleton className="h-6 w-40 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-10 w-full" />
        </CardHeader>
      </Card>
    </div>
  </div>
);

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const { data: jobs = [], isLoading: jobsLoading } = useRecruiterJobs();
  const { data: stats, isLoading: statsLoading } = useRecruiterStats();
  const { 
    hasActiveSubscription, 
    currentPlan, 
    jobPostsLimit, 
    jobPostsUsed, 
    jobPostsRemaining,
    canAccessAIInsights,
    canAccessScheduleInterview
  } = useSubscription();

  // Loading state
  const isLoading = jobsLoading || statsLoading;
  
  if (isLoading) {
    return (
      <RecruiterLayout>
        <div className="min-h-screen bg-gray-950 p-6">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-2xl font-bold text-white">
              Welcome back,{' '}
              <span className="text-orange-500">
                {user?.user_metadata?.full_name || 'Recruiter'}
              </span>
              ! 👋
            </h1>
            <p className="text-gray-400">Loading your dashboard...</p>
          </div>
          <div className="mt-8">
            <DashboardSkeleton />
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  return (
    <RecruiterLayout>
      <div className="min-h-screen p-6">
        {/* Simple Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Hello, <span className="text-orange-400">{user?.user_metadata?.full_name || 'Recruiter'}</span>! 👋
          </h1>
          <p className="text-gray-400">Here's what's happening with your job postings today.</p>
        </div>

        {/* Main Card with all content */}
        <div>
          {/* Stats Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="text-2xl font-bold text-white">{stats?.totalJobs || 0}</div>
              <div className="text-sm text-gray-400">{stats?.activeJobs || 0} active</div>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="text-2xl font-bold text-white">{stats?.totalApplications || 0}</div>
              <div className="text-sm text-gray-400">{stats?.pendingApplications || 0} pending</div>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="text-2xl font-bold text-white">{stats?.interviewApplications || 0}</div>
              <div className="text-sm text-gray-400">interviews</div>
            </div>
            <div className="text-center p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="text-2xl font-bold text-white">{jobPostsUsed}/{jobPostsLimit}</div>
              <div className="text-sm text-gray-400">{jobPostsRemaining} remaining</div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active Jobs Section */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-orange-400" />
                  Active Jobs
                </h3>
                {jobs?.length > 0 ? (
                  <div className="space-y-3">
                    {jobs.slice(0, 3).map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 border border-gray-700">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-500/10 rounded-lg">
                            <Briefcase className="h-5 w-5 text-orange-400" />
                          </div>
                          <div>
                            <h4 className="font-medium text-white">{job.title}</h4>
                            <p className="text-sm text-gray-400">{job.applications || 0} applications</p>
                          </div>
                        </div>
                        <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
                          {job.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <FileText className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-400">No active jobs found</p>
                    <Button className="mt-3" asChild>
                      <Link to="/post-job">
                        <Plus className="mr-2 h-4 w-4" /> Post a Job
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

            </div>

            {/* Right Sidebar */}
            <div>
              {/* Subscription Status */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Crown className="h-5 w-5 text-purple-400" />
                  Subscription Status
                </h3>
                <div className="space-y-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Current Plan</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">
                        {hasActiveSubscription 
                          ? `${currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} Plan`
                          : 'Free Plan'}
                      </span>
                      <Badge 
                        variant={hasActiveSubscription ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {hasActiveSubscription ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Job Posts Used</span>
                      <span className="font-medium text-white">
                        {jobPostsUsed} / {jobPostsLimit}
                      </span>
                    </div>
                    <Progress 
                      value={(jobPostsUsed / jobPostsLimit) * 100} 
                      className="h-2 bg-gray-700"
                    />
                    <p className="text-xs text-gray-500 text-right">
                      {jobPostsRemaining} posts remaining
                    </p>
                  </div>

                  <div className="pt-2">
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                        <span className="text-gray-300">Post up to {jobPostsLimit} jobs</span>
                      </li>
                      {hasActiveSubscription && canAccessAIInsights && (
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                          <span className="text-gray-300">AI-powered candidate matching</span>
                        </li>
                      )}
                      {hasActiveSubscription && canAccessScheduleInterview && (
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                          <span className="text-gray-300">Schedule interviews</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <Button 
                    className="w-full" 
                    variant={hasActiveSubscription ? 'outline' : 'default'}
                    onClick={() => window.location.href = hasActiveSubscription ? '/billing' : '/pricing'}
                  >
                    {hasActiveSubscription ? 'Manage Subscription' : 'Upgrade Now'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <RecruiterFooter />
    </RecruiterLayout>
  );
};

export default RecruiterDashboard;

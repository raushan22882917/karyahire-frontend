import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Award, Target, Activity, Zap, Search, Bell, Settings, User, MessageSquare, Users, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from '@/hooks/useSubscription';
import { useAllApplications } from '@/hooks/useAllApplications';
import { useCompanyQuestions } from '@/hooks/useCompanyQuestions';
import RecommendedJobsTabs from '@/components/dashboard/RecommendedJobsTabs';
import SkillMatchedJobsSection from './SkillMatchedJobsSection';
import ProfileMinimal from './ProfileMinimal';
import { useNavigate } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";

interface OverviewTabProps {
  onTabChange: (tab: string) => void;
  onShowPricingDialog: () => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ onTabChange, onShowPricingDialog }) => {
  const { user, userProfile } = useAuth();
  const { hasActiveSubscription } = useSubscription();
  const { data: applications = [] } = useAllApplications();
  const { data: companyQuestions = [] } = useCompanyQuestions();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Calculate user's contribution stats
  const userContributions = companyQuestions.filter(q => q.user_id === user?.id).length;
  const totalContributors = new Set(companyQuestions.map(q => q.user_id)).size;

  // Get avatar URL from userProfile
  useEffect(() => {
    if (userProfile?.avatar_url) {
      const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(userProfile.avatar_url);
      setAvatarUrl(publicUrlData?.publicUrl || null);
    } else {
      setAvatarUrl(null);
    }
  }, [userProfile]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Status Card */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Award className="h-5 w-5 text-orange-400" />
              Subscription Status
            </CardTitle>
            <CardDescription className="text-gray-300">Manage your subscription and access levels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-700/30 rounded-lg">
                <div>
                  <p className="font-medium text-white">Current Plan</p>
                  <p className="text-sm text-gray-300">{hasActiveSubscription ? 'Premium' : 'Free'}</p>
                </div>
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/30">
                  {hasActiveSubscription ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Auto-apply Limit</span>
                  <span className="font-medium text-white">
                    {hasActiveSubscription ? 'Unlimited' : '10/day'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">AI Job Matching</span>
                  <span className="font-medium text-white">
                    {hasActiveSubscription ? '✅ Enabled' : '❌ Limited'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Priority Support</span>
                  <span className="font-medium text-white">
                    {hasActiveSubscription ? '✅ Included' : '❌ Not included'}
                  </span>
                </div>
              </div>
              
              <Button 
                onClick={onShowPricingDialog}
                className="w-full mt-4 bg-orange-500 hover:bg-orange-600 text-white"
              >
                {hasActiveSubscription ? 'Manage Subscription' : 'Upgrade Now'}
              </Button>
              
              {hasActiveSubscription && (
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-400">Next billing date: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
                  <button className="text-xs text-orange-400 hover:underline mt-1">
                    Cancel subscription
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Skill Match Summary Card */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Target className="h-5 w-5 text-orange-400" />
              Skill Match Summary
            </CardTitle>
            <CardDescription className="text-gray-300">Your job matching overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-orange-500/10 p-4 rounded-lg border border-orange-500/30">
                  <p className="text-2xl font-bold text-orange-400">
                    {applications.filter(a => a.status === 'quick apply').length}
                  </p>
                  <p className="text-sm text-orange-300">Quick Applied</p>
                </div>
                <div className="bg-green-500/10 p-4 rounded-lg border border-green-500/30">
                  <p className="text-2xl font-bold text-green-400">
                    {applications.filter(a => a.status === 'applied').length}
                  </p>
                  <p className="text-sm text-green-300">Total Applied</p>
                </div>
              </div>
              <div className="pt-2 space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
                  onClick={() => onTabChange('applications')}
                >
                  View Applications
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full border-orange-500/50 text-orange-400 hover:bg-orange-500/20"
                  onClick={() => window.location.href = '/jobs'}
                >
                  Browse All Jobs
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Community Contribution Card */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-blue-500/20 transition-all duration-300 hover:border-blue-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <MessageSquare className="h-5 w-5 text-blue-400" />
              Community Contribution
            </CardTitle>
            <CardDescription className="text-gray-300">Your impact on the community</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/30">
                  <p className="text-2xl font-bold text-blue-400">
                    {userContributions}
                  </p>
                  <p className="text-sm text-blue-300">Questions Shared</p>
                </div>
                <div className="bg-purple-500/10 p-4 rounded-lg border border-purple-500/30">
                  <p className="text-2xl font-bold text-purple-400">
                    {totalContributors}
                  </p>
                  <p className="text-sm text-purple-300">Total Contributors</p>
                </div>
              </div>
              <div className="pt-2 space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full border-blue-500/50 text-blue-400 hover:bg-blue-500/20"
                  onClick={() => navigate('/contribute')}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Contribute Question
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
                  onClick={() => navigate('/company-questions')}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Browse Questions
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* User Profile Information Card */}
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <User className="h-5 w-5 text-orange-400" />
            Profile Information
          </CardTitle>
          <CardDescription className="text-gray-300">Your account details and preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-orange-500/90 rounded-full flex items-center justify-center">
                  {avatarUrl ? (
                    <img 
                      src={avatarUrl} 
                      alt="Profile" 
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-lg">
                      {userProfile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    {userProfile?.full_name || user?.email?.split('@')[0] || 'User'}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {userProfile?.email || user?.email || 'user@example.com'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Role</span>
                  <span className="font-medium text-white capitalize">
                    {userProfile?.role || 'Candidate'}
                  </span>
                </div>
                {userProfile?.company_name && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Company</span>
                    <span className="font-medium text-white">
                      {userProfile.company_name}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-700/30 p-4 rounded-lg">
                <h4 className="font-medium text-white mb-2">Quick Actions</h4>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
                    onClick={() => onTabChange('profile')}
                  >
                    Edit Profile
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
                    onClick={() => onTabChange('resume')}
                  >
                    Update Resume
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
                    onClick={() => onTabChange('skills')}
                  >
                    Manage Skills
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Skill-Matched Jobs Section - Full Width */}
      {/* <SkillMatchedJobsSection /> */}
      
     
      
      {/* <ProfileMinimal /> */}
    </div>
  );
};

export default OverviewTab;

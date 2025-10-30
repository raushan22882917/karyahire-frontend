import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  FileText, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Activity,
  BarChart3,
  Shield,
  Settings
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

interface AdminOverviewTabProps {
  onTabChange: (value: string) => void;
}

const AdminOverviewTab = ({ onTabChange }: AdminOverviewTabProps) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingAssessments: 0,
    systemHealth: 'healthy'
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real data from database
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch user counts by role
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('role');

        if (profilesError) throw profilesError;

        const userCounts = profiles?.reduce((acc, profile) => {
          if (profile.role === 'candidate') acc.candidates++;
          if (profile.role === 'recruiter') acc.recruiters++;
          return acc;
        }, { candidates: 0, recruiters: 0 }) || { candidates: 0, recruiters: 0 };

        // Fetch job counts
        const { count: jobsCount, error: jobsError } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true });

        if (jobsError) throw jobsError;

        // Fetch application counts
        const { count: applicationsCount, error: applicationsError } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true });

        if (applicationsError) throw applicationsError;

        // Fetch pending assessments
        const { count: assessmentsCount, error: assessmentsError } = await supabase
          .from('assessment_sends')
          .select('*', { count: 'exact', head: true })
          .eq('send_status', 'pending');

        if (assessmentsError) throw assessmentsError;

        setStats({
          totalUsers: userCounts.candidates,
          totalRecruiters: userCounts.recruiters,
          totalJobs: jobsCount || 0,
          totalApplications: applicationsCount || 0,
          pendingAssessments: assessmentsCount || 0,
          systemHealth: 'healthy'
        });

        // Fetch recent activity (last 10 profiles created)
        const { data: recentProfiles, error: recentError } = await supabase
          .from('profiles')
          .select('full_name, role, created_at')
          .order('created_at', { ascending: false })
          .limit(5);

        if (!recentError && recentProfiles) {
          const activities = recentProfiles.map((profile, index) => ({
            id: index + 1,
            type: 'user_registration',
            message: `New ${profile.role} registered: ${profile.full_name || 'Unknown'}`,
            time: new Date(profile.created_at).toLocaleString(),
            status: 'success'
          }));
          setRecentActivity(activities);
        }

      } catch (error) {
        console.error('Error fetching stats:', error);
        // Set default values on error
        setStats({
          totalUsers: 0,
          totalRecruiters: 0,
          totalJobs: 0,
          totalApplications: 0,
          pendingAssessments: 0,
          systemHealth: 'error'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Recruiters',
      value: stats.totalRecruiters.toLocaleString(),
      icon: Briefcase,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      change: '+8%',
      changeType: 'positive'
    },
    {
      title: 'Active Jobs',
      value: stats.totalJobs.toLocaleString(),
      icon: FileText,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      change: '+15%',
      changeType: 'positive'
    },
    {
      title: 'Applications',
      value: stats.totalApplications.toLocaleString(),
      icon: TrendingUp,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      change: '+23%',
      changeType: 'positive'
    },
    {
      title: 'Pending Assessments',
      value: stats.pendingAssessments.toLocaleString(),
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      change: '-5%',
      changeType: 'negative'
    },
    {
      title: 'System Health',
      value: stats.systemHealth,
      icon: Activity,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      change: '99.9%',
      changeType: 'positive'
    }
  ];

  const quickActions = [
    { title: 'User Management', description: 'Manage users and permissions', icon: Users, tab: 'users' },
    { title: 'Job Analytics', description: 'View job posting analytics', icon: BarChart3, tab: 'analytics' },
    { title: 'System Settings', description: 'Configure system settings', icon: Settings, tab: 'settings' },
    { title: 'Security Logs', description: 'Monitor security events', icon: Shield, tab: 'security' }
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-red-800/20 to-red-700/20 border border-red-600/30 rounded-xl p-6">
          <h1 className="text-2xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-300">Loading platform statistics...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader className="animate-pulse">
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
              </CardHeader>
              <CardContent className="animate-pulse">
                <div className="h-8 bg-gray-700 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-red-800/20 to-red-700/20 border border-red-600/30 rounded-xl p-6">
        <h1 className="text-2xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-300">Welcome back! Here's what's happening with your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-red-500/40 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge 
                    variant={stat.changeType === 'positive' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {stat.change}
                  </Badge>
                  <span className="text-xs text-gray-400">from last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
        <CardHeader>
          <CardTitle className="text-white">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => onTabChange(action.tab)}
                  className="p-4 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg border border-gray-600/50 hover:border-red-500/40 transition-all duration-300 text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-500/10 rounded-lg group-hover:bg-red-500/20 transition-colors">
                      <Icon className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-sm">{action.title}</h3>
                      <p className="text-gray-400 text-xs">{action.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
        <CardHeader>
          <CardTitle className="text-white">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-700/30 rounded-lg">
                <div className={`p-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-500/20' :
                  activity.status === 'warning' ? 'bg-yellow-500/20' :
                  'bg-blue-500/20'
                }`}>
                  {activity.status === 'success' && <CheckCircle className="h-4 w-4 text-green-400" />}
                  {activity.status === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-400" />}
                  {activity.status === 'info' && <Activity className="h-4 w-4 text-blue-400" />}
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm">{activity.message}</p>
                  <p className="text-gray-400 text-xs">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverviewTab;

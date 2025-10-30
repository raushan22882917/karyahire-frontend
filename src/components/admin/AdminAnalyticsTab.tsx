import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Briefcase, 
  FileText, 
  Activity,
  Calendar,
  Download,
  Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

const AdminAnalyticsTab = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    userGrowth: [],
    jobPostings: [],
    applications: [],
    assessments: []
  });

  // Fetch real analytics data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setLoading(true);
      try {
        // Calculate date range based on timeRange
        const endDate = new Date();
        const startDate = new Date();
        
        switch (timeRange) {
          case '7d':
            startDate.setDate(endDate.getDate() - 7);
            break;
          case '30d':
            startDate.setDate(endDate.getDate() - 30);
            break;
          case '90d':
            startDate.setDate(endDate.getDate() - 90);
            break;
          case '1y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
          default:
            startDate.setDate(endDate.getDate() - 7);
        }

        // Fetch user growth data
        const { data: userGrowthData, error: userError } = await supabase
          .from('profiles')
          .select('created_at')
          .gte('created_at', startDate.toISOString())
          .lte('created_at', endDate.toISOString())
          .order('created_at', { ascending: true });

        if (userError) throw userError;

        // Process user growth data
        const userGrowth = processDateData(userGrowthData || [], 'created_at', 'users');

        // Fetch job postings data
        const { data: jobData, error: jobError } = await supabase
          .from('jobs')
          .select('created_at')
          .gte('created_at', startDate.toISOString())
          .lte('created_at', endDate.toISOString())
          .order('created_at', { ascending: true });

        if (jobError) throw jobError;

        const jobPostings = processDateData(jobData || [], 'created_at', 'jobs');

        // Fetch applications data
        const { data: applicationData, error: applicationError } = await supabase
          .from('applications')
          .select('applied_at')
          .gte('applied_at', startDate.toISOString())
          .lte('applied_at', endDate.toISOString())
          .order('applied_at', { ascending: true });

        if (applicationError) throw applicationError;

        const applications = processDateData(applicationData || [], 'applied_at', 'applications');

        // Fetch assessments data
        const { data: assessmentData, error: assessmentError } = await supabase
          .from('assessment_sends')
          .select('sent_at')
          .gte('sent_at', startDate.toISOString())
          .lte('sent_at', endDate.toISOString())
          .order('sent_at', { ascending: true });

        if (assessmentError) throw assessmentError;

        const assessments = processDateData(assessmentData || [], 'sent_at', 'assessments');

        setAnalytics({
          userGrowth,
          jobPostings,
          applications,
          assessments
        });

      } catch (error) {
        console.error('Error fetching analytics data:', error);
        // Set empty data on error
        setAnalytics({
          userGrowth: [],
          jobPostings: [],
          applications: [],
          assessments: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [timeRange]);

  // Helper function to process date data into chart format
  const processDateData = (data: any[], dateField: string, countField: string) => {
    const dateMap = new Map();
    
    // Initialize all dates in range with 0
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    // Count occurrences by date
    data.forEach(item => {
      if (item[dateField]) {
        const date = new Date(item[dateField]).toISOString().split('T')[0];
        dateMap.set(date, (dateMap.get(date) || 0) + 1);
      }
    });

    // Convert to array format
    const result = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        [countField]: dateMap.get(dateStr) || 0
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return result;
  };

  const [metrics, setMetrics] = useState([
    {
      title: 'Total Users',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-500'
    },
    {
      title: 'Active Jobs',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: Briefcase,
      color: 'text-green-500'
    },
    {
      title: 'Applications',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: FileText,
      color: 'text-purple-500'
    },
    {
      title: 'Assessments',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: Activity,
      color: 'text-orange-500'
    }
  ]);

  // Fetch metrics data
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Fetch total users
        const { count: totalUsers, error: usersError } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        if (usersError) throw usersError;

        // Fetch total jobs
        const { count: totalJobs, error: jobsError } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true });

        if (jobsError) throw jobsError;

        // Fetch total applications
        const { count: totalApplications, error: applicationsError } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true });

        if (applicationsError) throw applicationsError;

        // Fetch total assessments
        const { count: totalAssessments, error: assessmentsError } = await supabase
          .from('assessment_sends')
          .select('*', { count: 'exact', head: true });

        if (assessmentsError) throw assessmentsError;

        // Calculate previous period data for comparison
        const endDate = new Date();
        const startDate = new Date();
        const prevEndDate = new Date();
        const prevStartDate = new Date();

        switch (timeRange) {
          case '7d':
            startDate.setDate(endDate.getDate() - 7);
            prevEndDate.setDate(endDate.getDate() - 7);
            prevStartDate.setDate(endDate.getDate() - 14);
            break;
          case '30d':
            startDate.setDate(endDate.getDate() - 30);
            prevEndDate.setDate(endDate.getDate() - 30);
            prevStartDate.setDate(endDate.getDate() - 60);
            break;
          case '90d':
            startDate.setDate(endDate.getDate() - 90);
            prevEndDate.setDate(endDate.getDate() - 90);
            prevStartDate.setDate(endDate.getDate() - 180);
            break;
          case '1y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            prevEndDate.setFullYear(endDate.getFullYear() - 1);
            prevStartDate.setFullYear(endDate.getFullYear() - 2);
            break;
        }

        // Fetch previous period data for comparison
        const { count: prevUsers, error: prevUsersError } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', prevStartDate.toISOString())
          .lte('created_at', prevEndDate.toISOString());

        if (prevUsersError) throw prevUsersError;

        const { count: prevJobs, error: prevJobsError } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', prevStartDate.toISOString())
          .lte('created_at', prevEndDate.toISOString());

        if (prevJobsError) throw prevJobsError;

        const { count: prevApplications, error: prevApplicationsError } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .gte('applied_at', prevStartDate.toISOString())
          .lte('applied_at', prevEndDate.toISOString());

        if (prevApplicationsError) throw prevApplicationsError;

        const { count: prevAssessments, error: prevAssessmentsError } = await supabase
          .from('assessment_sends')
          .select('*', { count: 'exact', head: true })
          .gte('sent_at', prevStartDate.toISOString())
          .lte('sent_at', prevEndDate.toISOString());

        if (prevAssessmentsError) throw prevAssessmentsError;

        // Calculate percentage changes
        const calculateChange = (current: number, previous: number) => {
          if (previous === 0) return current > 0 ? '+100%' : '0%';
          const change = ((current - previous) / previous) * 100;
          return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
        };

        setMetrics([
          {
            title: 'Total Users',
            value: (totalUsers || 0).toLocaleString(),
            change: calculateChange(totalUsers || 0, prevUsers || 0),
            changeType: (totalUsers || 0) >= (prevUsers || 0) ? 'positive' : 'negative',
            icon: Users,
            color: 'text-blue-500'
          },
          {
            title: 'Active Jobs',
            value: (totalJobs || 0).toLocaleString(),
            change: calculateChange(totalJobs || 0, prevJobs || 0),
            changeType: (totalJobs || 0) >= (prevJobs || 0) ? 'positive' : 'negative',
            icon: Briefcase,
            color: 'text-green-500'
          },
          {
            title: 'Applications',
            value: (totalApplications || 0).toLocaleString(),
            change: calculateChange(totalApplications || 0, prevApplications || 0),
            changeType: (totalApplications || 0) >= (prevApplications || 0) ? 'positive' : 'negative',
            icon: FileText,
            color: 'text-purple-500'
          },
          {
            title: 'Assessments',
            value: (totalAssessments || 0).toLocaleString(),
            change: calculateChange(totalAssessments || 0, prevAssessments || 0),
            changeType: (totalAssessments || 0) >= (prevAssessments || 0) ? 'positive' : 'negative',
            icon: Activity,
            color: 'text-orange-500'
          }
        ]);

      } catch (error) {
        console.error('Error fetching metrics:', error);
      }
    };

    fetchMetrics();
  }, [timeRange]);

  const [topSkills, setTopSkills] = useState<any[]>([]);
  const [topCompanies, setTopCompanies] = useState<any[]>([]);

  // Fetch top skills and companies data
  useEffect(() => {
    const fetchTopData = async () => {
      try {
        // Fetch top skills from job requirements
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('skills_required')
          .not('skills_required', 'is', null);

        if (jobsError) throw jobsError;

        // Process skills data
        const skillCounts = new Map();
        jobsData?.forEach(job => {
          if (job.skills_required && Array.isArray(job.skills_required)) {
            job.skills_required.forEach((skill: string) => {
              const normalizedSkill = skill.trim().toLowerCase();
              skillCounts.set(normalizedSkill, (skillCounts.get(normalizedSkill) || 0) + 1);
            });
          }
        });

        const totalSkills = Array.from(skillCounts.values()).reduce((sum, count) => sum + count, 0);
        const topSkillsData = Array.from(skillCounts.entries())
          .map(([skill, count]) => ({
            skill: skill.charAt(0).toUpperCase() + skill.slice(1),
            count,
            percentage: totalSkills > 0 ? ((count / totalSkills) * 100).toFixed(1) : 0
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        setTopSkills(topSkillsData);

        // Fetch top companies
        const { data: companiesData, error: companiesError } = await supabase
          .from('jobs')
          .select('company, company_id')
          .not('company', 'is', null);

        if (companiesError) throw companiesError;

        // Process companies data
        const companyStats = new Map();
        companiesData?.forEach(job => {
          if (job.company) {
            const company = job.company.trim();
            if (!companyStats.has(company)) {
              companyStats.set(company, { jobs: 0, applications: 0 });
            }
            companyStats.get(company).jobs += 1;
          }
        });

        // Get application counts for each company
        for (const [company, stats] of companyStats) {
          const { count: applicationCount, error: appError } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('job_id', companiesData.find(j => j.company === company)?.company_id);

          if (!appError) {
            stats.applications = applicationCount || 0;
          }
        }

        const topCompaniesData = Array.from(companyStats.entries())
          .map(([company, stats]) => ({
            company,
            jobs: stats.jobs,
            applications: stats.applications
          }))
          .sort((a, b) => b.jobs - a.jobs)
          .slice(0, 5);

        setTopCompanies(topCompaniesData);

      } catch (error) {
        console.error('Error fetching top data:', error);
        setTopSkills([]);
        setTopCompanies([]);
      }
    };

    fetchTopData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
            <p className="text-gray-400">Loading platform performance and user insights...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-400">Platform performance and user insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-md text-white text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-red-500/40 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">
                  {metric.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${metric.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{metric.value}</div>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge 
                    variant={metric.changeType === 'positive' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {metric.change}
                  </Badge>
                  <span className="text-xs text-gray-400">vs last period</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white">User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-gray-700/30 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">Chart visualization would go here</p>
                <p className="text-gray-500 text-sm">Integration with charting library needed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Postings Chart */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white">Job Postings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-gray-700/30 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">Chart visualization would go here</p>
                <p className="text-gray-500 text-sm">Integration with charting library needed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Skills and Companies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Skills */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white">Top Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topSkills.map((skill, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
                      <span className="text-red-400 text-sm font-medium">{index + 1}</span>
                    </div>
                    <span className="text-white font-medium">{skill.skill}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-sm font-medium">{skill.count}</div>
                    <div className="text-gray-400 text-xs">{skill.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Companies */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white">Top Companies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCompanies.map((company, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <span className="text-blue-400 text-sm font-medium">{index + 1}</span>
                    </div>
                    <div>
                      <div className="text-white font-medium">{company.company}</div>
                      <div className="text-gray-400 text-xs">{company.jobs} jobs posted</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-sm font-medium">{company.applications}</div>
                    <div className="text-gray-400 text-xs">applications</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminAnalyticsTab;

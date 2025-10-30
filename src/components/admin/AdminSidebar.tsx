import React, { useEffect, useState } from 'react';
import { 
  Users, 
  BarChart3, 
  Settings, 
  Shield, 
  Database, 
  Activity, 
  FileText, 
  Briefcase, 
  MessageSquare, 
  Bell, 
  LogOut, 
  Home,
  User,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Table,
  Mail,
  Building,
  BookOpen,
  MessageCircle,
  TestTube,
  CreditCard,
  UserCheck,
  FolderOpen,
  Globe,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (value: string) => void;
}

const AdminSidebar = ({ activeTab, onTabChange }: AdminSidebarProps) => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  
  // Database tables with their corresponding icons and labels
  const databaseTables = [
    { table: 'profiles', label: 'User Profiles', icon: Users, description: 'User accounts and profiles' },
    { table: 'applications', label: 'Job Applications', icon: FileText, description: 'Job applications and status' },
    { table: 'jobs', label: 'Job Postings', icon: Briefcase, description: 'Active job postings' },
    { table: 'internship', label: 'Internships', icon: BookOpen, description: 'Internship opportunities' },
    { table: 'remote', label: 'Remote Jobs', icon: Globe, description: 'Remote work positions' },
    { table: 'companies', label: 'Companies', icon: Building, description: 'Company information' },
    { table: 'recruiter_test_questions', label: 'Test Questions', icon: TestTube, description: 'Assessment questions' },
    { table: 'test_attempts', label: 'Test Attempts', icon: CheckCircle, description: 'User test attempts' },
    { table: 'test_answers', label: 'Test Answers', icon: UserCheck, description: 'User test responses' },
    { table: 'assessment_sends', label: 'Assessment Sends', icon: Zap, description: 'Sent assessments' },
    { table: 'company_questions', label: 'Company Questions', icon: MessageCircle, description: 'Interview questions' },
    { table: 'question_likes', label: 'Question Likes', icon: Activity, description: 'Question interactions' },
    { table: 'recruiter_candidate_messages', label: 'Messages', icon: MessageSquare, description: 'Recruiter-candidate messages' },
    { table: 'application_messages', label: 'Application Messages', icon: Mail, description: 'Application communications' },
    { table: 'resume_analyses', label: 'Resume Analyses', icon: FolderOpen, description: 'Resume analysis data' },
    { table: 'subscriptions', label: 'Subscriptions', icon: CreditCard, description: 'User subscriptions' },
    { table: 'contacts', label: 'Contact Forms', icon: Bell, description: 'Contact form submissions' },
    { table: 'services', label: 'Services', icon: Settings, description: 'Platform services' },
    { table: 'team_members', label: 'Team Members', icon: User, description: 'Team information' },
    { table: 'news', label: 'News Articles', icon: TrendingUp, description: 'News and updates' },
    { table: 'govt_research_jobs', label: 'Govt Research Jobs', icon: Database, description: 'Government research positions' },
    { table: 'startup_ai_jobs', label: 'Startup AI Jobs', icon: Shield, description: 'Startup AI positions' }
  ];

  const adminTabs = [
    { value: 'overview', label: 'Overview', icon: BarChart3 },
    { value: 'analytics', label: 'Analytics', icon: TrendingUp },
    { value: 'settings', label: 'Settings', icon: Settings },
  ];

  // Get avatar URL from userProfile
  useEffect(() => {
    if (userProfile?.avatar_url) {
      const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(userProfile.avatar_url);
      setAvatarUrl(publicUrlData?.publicUrl || null);
    } else {
      setAvatarUrl(null);
    }
  }, [userProfile]);

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900/95 to-gray-800/95 backdrop-blur-sm border-r border-gray-700/50 h-screen fixed left-0 top-0 overflow-y-auto shadow-2xl">
      <div className="p-4">
        {/* Back to Home Button */}
        <div className="mb-4">
          <button
            onClick={handleBackToHome}
            className="w-full bg-gradient-to-r from-gray-700/80 to-gray-600/80 hover:from-gray-600/80 hover:to-gray-500/80 text-gray-200 hover:text-white font-medium py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 border border-gray-600/40 hover:border-gray-500/60 shadow-lg hover:shadow-xl"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Admin Profile Section */}
        <div className="mb-6 p-4 bg-gradient-to-r from-red-800/60 to-red-700/60 rounded-xl border border-red-600/30 shadow-lg">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg ring-2 ring-red-400/30">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt="Admin Profile" 
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <Shield className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-white truncate">
                {userProfile?.full_name || user?.email?.split('@')[0] || 'Admin'}
              </h2>
              <p className="text-red-200 text-sm truncate">
                {userProfile?.email || user?.email || 'admin@example.com'}
              </p>
              <div className="flex items-center mt-1">
                <Shield className="h-3 w-3 text-red-300 mr-1" />
                <span className="text-red-300 text-xs font-medium">Administrator</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="space-y-1 mb-6">
          {adminTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => onTabChange(tab.value)}
                className={cn(
                  "w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-all duration-300 group",
                  activeTab === tab.value
                    ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/25 transform scale-[1.02]"
                    : "text-gray-300 hover:bg-gray-700/60 hover:text-white hover:bg-gradient-to-r hover:from-gray-700/60 hover:to-gray-600/60"
                )}
              >
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-300",
                  activeTab === tab.value 
                    ? "text-white" 
                    : "text-gray-400 group-hover:text-gray-200"
                )} />
                <span className="font-medium text-sm">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Database Tables Section */}
        <div className="mt-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
            Database Tables
          </h3>
          <nav className="space-y-1">
            {databaseTables.map((table) => {
              const Icon = table.icon;
              return (
                <button
                  key={table.table}
                  onClick={() => onTabChange(`table-${table.table}`)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-all duration-300 group",
                    activeTab === `table-${table.table}`
                      ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/25"
                      : "text-gray-300 hover:bg-gray-700/60 hover:text-white"
                  )}
                >
                  <Icon className={cn(
                    "h-4 w-4 transition-all duration-300",
                    activeTab === `table-${table.table}` 
                      ? "text-white" 
                      : "text-gray-400 group-hover:text-gray-200"
                  )} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{table.label}</div>
                    <div className="text-xs text-gray-400 truncate">{table.description}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="mt-auto pt-4 border-t border-gray-700/50">
          <button
            onClick={handleLogout}
            className="w-full bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-500/80 hover:to-red-600/80 text-white font-medium py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 border border-red-500/40 hover:border-red-400/60 shadow-lg hover:shadow-xl hover:shadow-red-500/25"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;

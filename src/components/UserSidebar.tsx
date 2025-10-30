import React, { useEffect, useState } from 'react';
import { BellDot, Zap, Settings, User, FileText, Briefcase, BarChart3, Award, Clock, Search, MessageSquare, Home, Crown, MessageCircle, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface UserSidebarProps {
  activeTab: string;
  onTabChange: (value: string) => void;
}

const UserSidebar = ({ activeTab, onTabChange }: UserSidebarProps) => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  
  const tabs = [
    { value: 'overview', label: 'Overview', icon: BarChart3 },
    { value: 'resume', label: 'Resume', icon: FileText },
    { value: 'profile', label: 'Profile', icon: User },
    { value: 'skills', label: 'Skills', icon: Award },
    { value: 'experience', label: 'Experience', icon: Clock },
    { value: 'applications', label: 'Applications', icon: Briefcase },
    { value: 'auto-apply', label: 'Auto Apply', icon: Zap },
    { value: 'contribute', label: 'Contribute', icon: MessageSquare },
    { value: 'chat', label: 'Chat', icon: MessageCircle },
    { value: 'assessments', label: 'Assign Assessment', icon: FileText },
    { value: 'notifications', label: 'Notifications', icon: BellDot },
    { value: 'subscription', label: 'Upgrade', icon: Crown },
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

  const handleApplyForJob = () => {
    navigate('/');
  };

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

        {/* User Profile Section */}
        <div className="mb-6 p-4 bg-gradient-to-r from-gray-800/60 to-gray-700/60 rounded-xl border border-gray-600/30 shadow-lg">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg ring-2 ring-orange-400/30">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt="Profile" 
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <User className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-white truncate">
                {userProfile?.full_name || user?.email?.split('@')[0] || 'User'}
              </h2>
              <p className="text-gray-300 text-sm truncate">
                {userProfile?.email || user?.email || 'user@example.com'}
              </p>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="space-y-1 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => onTabChange(tab.value)}
                className={cn(
                  "w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-all duration-300 group",
                  activeTab === tab.value
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 transform scale-[1.02]"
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

export default UserSidebar;

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MdDashboard, MdWork, MdPerson, MdSchool, MdMessage, MdSettings, MdLogout, MdCreditCard, MdChat, MdQuestionAnswer } from "react-icons/md";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useCurrentUserProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";

const menuItems = [
  { icon: MdDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: MdWork, label: "Find Jobs", path: "/jobs" },
  { icon: MdSchool, label: "Internships", path: "/internship" },
  { icon: MdWork, label: "Remote Jobs", path: "/remote" },
  { icon: MdQuestionAnswer, label: "Interview Questions", path: "/company-questions" },
  { icon: MdChat, label: "Chat", path: "/chat" },
  { icon: MdCreditCard, label: "Subscription", path: "/student-subscription" },
  { icon: MdPerson, label: "Profile", path: "/edit-profile" },
  { icon: MdSettings, label: "Settings", path: "/settings" },
];

export function CandidateSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userProfile } = useAuth();
  const { data: profileData } = useCurrentUserProfile();
  const { toast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast({
        title: "Success",
        description: "Logged out successfully!",
      });
      navigate('/auth');
    } catch (error: any) {
      console.error('Error logging out:', error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Sidebar variant="inset" className="bg-gradient-to-b from-gray-950 to-gray-900">
      <SidebarHeader className="relative overflow-hidden border-b border-gray-800 bg-gradient-to-r from-gray-900 via-gray-900/90 to-gray-900/80">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="relative z-10 flex items-center gap-3 px-4 py-4">
          <Avatar className="h-12 w-12 border-2 border-orange-500/50 shadow-lg shadow-orange-500/20 bg-gradient-to-br from-orange-500/10 to-amber-500/5">
            <AvatarImage 
              src={profileData?.avatar_url || undefined} 
              alt="Profile" 
              className="object-cover"
            />
            <AvatarFallback className="bg-black text-orange-400 border border-orange-500/30">
              <MdPerson className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-white">
              {profileData?.full_name || userProfile?.full_name || "Candidate Portal"}
            </span>
            <span className="text-xs text-gray-400">Candidate Dashboard</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <SidebarMenu className="relative z-10">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  onClick={() => {
                    navigate(item.path);
                  }}
                  isActive={isActive}
                  className={`w-full justify-start group transition-all duration-150 rounded-lg px-4 py-3 mb-1 ${isActive 
                    ? 'bg-gradient-to-r from-orange-500/5 to-transparent border-l-4 border-orange-500 font-semibold text-orange-300 shadow-lg shadow-orange-500/10' 
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-orange-300 hover:border-l-2 hover:border-orange-500/30'}`}
                >
                  <Icon className={`h-5 w-5 mr-3 transition-colors duration-150 ${isActive 
                    ? 'text-orange-400' 
                    : 'text-gray-500 group-hover:text-orange-400'}`} />
                  <span className="font-medium text-sm flex-1 text-left">
                    {item.label}
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="relative border-t border-gray-800 p-4 bg-gradient-to-b from-gray-900/80 to-gray-900/90">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_100%,#000_70%,transparent_100%)]"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/10 flex items-center justify-center border border-orange-500/20">
              <span className="text-xs font-medium text-orange-400">
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-white">
                {user?.user_metadata?.full_name || 'User'}
              </p>
              <p className="text-xs text-gray-400">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-orange-400 hover:bg-orange-500/10 rounded-full h-9 w-9 border border-gray-700 hover:border-orange-500/30 transition-all"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={isLoggingOut ? 'Logging out...' : 'Logout'}
          >
            <MdLogout className="h-5 w-5" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
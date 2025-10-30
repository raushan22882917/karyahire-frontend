import React from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MdBusiness, MdMenu, MdWorkspacePremium, MdLock } from "react-icons/md";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentUserProfile } from "@/hooks/useProfile";
import { useSubscription } from "@/hooks/useSubscription";

interface RecruiterLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function RecruiterLayout({ children, className = "" }: RecruiterLayoutProps) {
  const { userProfile } = useAuth();
  const { data: profileData } = useCurrentUserProfile();
  const { currentPlan, hasActiveSubscription } = useSubscription();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-gradient-to-b from-gray-950 to-gray-900">
        <RecruiterSidebar />
        
        <SidebarInset className="flex-1 w-full">
          {/* Mobile Header - shows only on mobile when sidebar is closed */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-gradient-to-r from-gray-950 to-gray-900 border-b border-gray-800 sticky top-0 z-50">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8 border-2 border-orange-500/50 bg-gradient-to-br from-orange-500/10 to-amber-500/5">
                <AvatarImage 
                  src={profileData?.company_logo || undefined} 
                  alt="Company Logo" 
                  className="object-cover"
                />
                <AvatarFallback className="bg-black text-orange-400 border border-orange-500/30">
                  <MdBusiness className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-semibold text-white text-sm">
                  {profileData?.company_name || userProfile?.company_name || "Company Portal"}
                </span>
                <Badge 
                  variant={hasActiveSubscription ? "default" : "secondary"} 
                  className="text-xs px-1.5 py-0.5 rounded-full flex items-center gap-1 bg-black/60 border border-orange-500/30 w-fit mt-0.5"
                >
                  {hasActiveSubscription ? (
                    <>
                      <MdWorkspacePremium className="h-2.5 w-2.5 text-orange-400" />
                      <span className="capitalize text-orange-300 text-xs">{currentPlan === 'starter' ? 'Starter' : currentPlan}</span>
                    </>
                  ) : (
                    <>
                      <MdLock className="h-2.5 w-2.5 text-gray-400" />
                      <span className="text-gray-400 text-xs">Free</span>
                    </>
                  )}
                </Badge>
              </div>
            </div>
            <SidebarTrigger className="text-orange-400 hover:bg-orange-500/10 p-2 rounded-md border border-gray-700 bg-gray-800/50 transition-colors">
              <MdMenu className="h-6 w-6" />
            </SidebarTrigger>
          </div>
          
          {/* Main Content */}
          <div className="bg-gradient-to-b from-gray-950 to-gray-900 min-h-full">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
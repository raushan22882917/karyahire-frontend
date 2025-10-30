import React, { useState } from 'react';
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { isAdmin } from "@/lib/role-utils";

// Import admin tab components
import {
  AdminOverviewTab,
  AdminUsersTab,
  AdminAnalyticsTab,
  AdminSettingsTab,
  AdminDatabaseTab
} from '@/components/admin';

const AdminDashboard = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  // Add a function to handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  // Check if user is admin based on profile role
  const userIsAdmin = isAdmin(userProfile);

  if (!user) {
    return <div className="text-center py-10 text-white">Please log in to view the admin dashboard.</div>;
  }

  if (!userIsAdmin) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-gray-400">You don't have permission to access the admin dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <AdminSidebar activeTab={activeTab} onTabChange={handleTabChange} />
      
      <div className="ml-64 p-8">
        <Tabs value={activeTab} className="w-full">
          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-0">
            <AdminOverviewTab onTabChange={handleTabChange} />
          </TabsContent>

          {/* Database Tables - Dynamic Tab Content */}
          {activeTab.startsWith('table-') && (
            <TabsContent value={activeTab} className="mt-0">
              <AdminDatabaseTab activeTable={activeTab.replace('table-', '')} />
            </TabsContent>
          )}

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-0">
            <AdminAnalyticsTab />
          </TabsContent>


          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-0">
            <AdminSettingsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;

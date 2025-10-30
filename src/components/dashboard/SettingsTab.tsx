import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, LogOut, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const SettingsTab: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Settings className="h-5 w-5 text-orange-400" />
            Account Settings
          </CardTitle>
          <CardDescription className="text-gray-300">
            Manage your account preferences and security settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {/* Profile Section */}
            <div className="border-b border-gray-700/50 pb-6">
              <h3 className="text-lg font-medium text-white mb-4">Profile Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
                  <Input 
                    id="name" 
                    defaultValue={user?.user_metadata?.full_name || ''} 
                    className="bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                  <Input 
                    id="email" 
                    type="email" 
                    defaultValue={user?.email || ''} 
                    className="bg-gray-700/50 border-gray-600/50 text-white"
                    disabled
                  />
                </div>
              </div>
              <div className="mt-6">
                <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                  Save Changes
                </Button>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="border-b border-gray-700/50 pb-6">
              <h3 className="text-lg font-medium text-white mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-200">Email Notifications</h4>
                    <p className="text-sm text-gray-400">Receive email updates about your applications</p>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="email-notifications" defaultChecked className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-orange-500 focus:ring-orange-500" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-200">Application Updates</h4>
                    <p className="text-sm text-gray-400">Get notified when your application status changes</p>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="app-updates" defaultChecked className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-orange-500 focus:ring-orange-500" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-200">Job Recommendations</h4>
                    <p className="text-sm text-gray-400">Receive personalized job recommendations</p>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="job-recommendations" defaultChecked className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-orange-500 focus:ring-orange-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div>
              <h3 className="text-lg font-medium text-white mb-4">Account Actions</h3>
              <div className="space-y-4">
                <Button variant="outline" className="w-full justify-start text-gray-200 hover:text-white border-gray-600/50 hover:border-red-500/50 hover:bg-red-500/10">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out of all devices
                </Button>
                <Button variant="outline" className="w-full justify-start text-gray-200 hover:text-white border-gray-600/50 hover:border-red-500/50 hover:bg-red-500/10">
                  <Trash2 className="h-4 w-4 mr-2 text-red-400" />
                  <span className="text-red-400">Delete Account</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsTab;

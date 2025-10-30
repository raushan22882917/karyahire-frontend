import React, { useEffect, useState } from 'react';
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useAssessmentSends } from '@/hooks/useAssessmentSends';
import { TestDetailsModal } from '@/components/TestDetailsModal';
import { PricingDialog } from '@/components/PricingDialog';
import UserSidebar from "@/components/UserSidebar";

// Import tab components
import {
  OverviewTab,
  ResumeTab,
  ProfileTab,
  ApplicationsTab,
  SettingsTab,
  SubscriptionTab,
  SkillsTab,
  ExperienceTab,
  ContributeTab,
  AutoApplyTab,
  ChatTab
} from '@/components/dashboard';
import { NotificationsList } from '@/components/dashboard/NotificationsList';
import { UserAssessments } from '@/components/dashboard';

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: assessmentSends = [] } = useAssessmentSends();
  const [showedAssessmentToast, setShowedAssessmentToast] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showPricingDialog, setShowPricingDialog] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);

  // Add a function to handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  // Show toast if there is a new assessment send (pending and sent_at within last 24h)
  useEffect(() => {
    if (!showedAssessmentToast && assessmentSends.length > 0) {
      const latest = assessmentSends[0];
      const sentAt = new Date(latest.sent_at);
      const now = new Date();
      const isRecent = (now.getTime() - sentAt.getTime()) < 24 * 60 * 60 * 1000;
      if (latest.send_status === 'pending' && isRecent) {
        toast({
          title: 'New Assessment Sent!',
          description: 'You have a new assessment to complete. Check your email or dashboard for details.',
        });
        setShowedAssessmentToast(true);
      }
    }
  }, [assessmentSends, showedAssessmentToast, toast]);

  if (!user) return <div className="text-center py-10">Please log in to view your dashboard.</div>;

  return (
    <div className="min-h-screen bg-gray-950">
      <UserSidebar activeTab={activeTab} onTabChange={handleTabChange} />
      
      <div className="ml-64 p-8">
        <Tabs value={activeTab} className="w-full">
          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-0">
            <OverviewTab 
              onTabChange={handleTabChange}
              onShowPricingDialog={() => setShowPricingDialog(true)}
            />
          </TabsContent>

          {/* Resume Tab */}
          <TabsContent value="resume" className="mt-0">
            <ResumeTab onShowPricingDialog={() => setShowPricingDialog(true)} />
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="mt-0">
            <ProfileTab />
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="mt-0">
            <SkillsTab />
          </TabsContent>

          {/* Experience Tab */}
          <TabsContent value="experience" className="mt-0">
            <ExperienceTab />
          </TabsContent>

          {/* Contribute Tab */}
          <TabsContent value="contribute" className="mt-0">
            <ContributeTab />
          </TabsContent>

          {/* Auto Apply Tab */}
          <TabsContent value="auto-apply" className="mt-0">
            <AutoApplyTab />
          </TabsContent>

          {/* Chat Tab */}
          <TabsContent value="chat" className="mt-0">
            <ChatTab />
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments" className="mt-0">
            <div className="space-y-6">
              <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40 rounded-lg">
                <div className="p-6">
                  <UserAssessments />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="mt-0">
            <ApplicationsTab 
              onTabChange={handleTabChange}
              onTestClick={(test) => {
                setSelectedTest(test);
                setIsTestModalOpen(true);
              }}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-0">
            <SettingsTab />
          </TabsContent>
          
          {/* Notifications Tab */}
          <TabsContent value="notifications" className="mt-0">
            <div className="space-y-6">
              <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40 rounded-lg">
                <div className="p-6">
                  <NotificationsList />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="mt-0">
            <SubscriptionTab />
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Test Details Modal */}
      <TestDetailsModal
        isOpen={isTestModalOpen}
        onClose={() => {
          setIsTestModalOpen(false);
          setSelectedTest(null);
        }}
        test={selectedTest}
        jobTitle={selectedTest ? selectedTest.job_title : undefined}
        companyName={selectedTest ? selectedTest.company_name : undefined}
      />
      
      {/* Subscription Popup Modal */}
      <PricingDialog 
        isOpen={showPricingDialog} 
        onClose={() => setShowPricingDialog(false)}
        type="jobseeker"
      />
    </div>
  );
};

export default Dashboard;
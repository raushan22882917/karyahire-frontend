
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Briefcase, TrendingUp } from "lucide-react";

interface WelcomeSectionProps {
  profile?: any;
}

const WelcomeSection = ({ profile }: WelcomeSectionProps) => {
  const { user } = useAuth();

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {profile?.full_name || user?.email?.split('@')[0] || 'User'}! 👋
          </h1>
          <p className="text-lg text-gray-600">
            Here's your personalized career dashboard with insights and opportunities.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Profile Status</p>
                  <p className="text-lg font-bold text-blue-600">
                    {profile?.full_name ? 'Active' : 'Incomplete'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WelcomeSection;

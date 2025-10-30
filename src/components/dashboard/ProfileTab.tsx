import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Brain, FileText } from "lucide-react";
import ProfileMinimal from './ProfileMinimal';
import AnalysisDataList from './AnalysisDataList';

const ProfileTab: React.FC = () => {
  return (
    <div className="space-y-6">
    
      
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
        <CardHeader>
          <CardTitle className="text-white">Your Profile</CardTitle>
          <CardDescription className="text-gray-300">Manage your personal information and preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileMinimal />
        </CardContent>
      </Card>
      
      <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Brain className="h-5 w-5 text-orange-400" />
            Resume Analysis Data
          </CardTitle>
          <CardDescription className="text-gray-300">AI-powered insights extracted from your uploaded resumes</CardDescription>
        </CardHeader>
        <CardContent>
          <AnalysisDataList />
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileTab;

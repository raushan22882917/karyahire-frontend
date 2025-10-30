import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Upload, FileText } from "lucide-react";
import ResumeUploadSection from './ResumeUploadSection';
import ResumeAnalysesList from './ResumeAnalysesList';

interface ResumeTabProps {
  onShowPricingDialog: () => void;
}

const ResumeTab: React.FC<ResumeTabProps> = ({ onShowPricingDialog }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Resume Upload Section */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Upload className="h-5 w-5 text-orange-400" />
              Upload Resume
            </CardTitle>
            <CardDescription className="text-gray-300">
              Upload your resume to get AI-powered analysis and insights. Supported formats: PDF, DOC, DOCX (Max 5MB).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResumeUploadSection onUpgradeClick={onShowPricingDialog} />
          </CardContent>
        </Card>
        
        {/* Right: Resume History */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <FileText className="h-5 w-5 text-orange-400" />
              Resume History
            </CardTitle>
            <CardDescription className="text-gray-300">
              View and manage your previously uploaded resumes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[300px] overflow-y-auto pr-2">
              <ResumeAnalysesList />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResumeTab;

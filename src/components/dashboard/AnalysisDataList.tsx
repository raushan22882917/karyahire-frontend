import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import { useResumeAnalyses } from "@/hooks/useResumeAnalysis";
import AnalysisDataCard from './AnalysisDataCard';

const AnalysisDataList = () => {
  const { analyses = [], isLoading } = useResumeAnalyses();

  if (isLoading) return <div className="text-center py-4 text-gray-300">Loading analysis data...</div>;
  if (analyses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-16 w-16 rounded-full bg-gray-700/50 flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-gray-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-200 mb-1">No resume analysis data yet</h3>
        <p className="text-gray-400 mb-6 max-w-sm mx-auto">
          Upload your resume to get AI-powered analysis and insights about your skills, experience, and qualifications.
        </p>
        <Button 
          className="bg-orange-500 hover:bg-orange-600 text-white"
          onClick={() => window.location.hash = '#resume'}
        >
          Upload Resume
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {analyses.map((analysis) => (
        <AnalysisDataCard key={analysis.id} analysis={analysis} />
      ))}
    </div>
  );
};

export default AnalysisDataList;

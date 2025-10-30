import React from 'react';
import { RecruiterLayout } from '@/components/recruiter/RecruiterLayout';
import { BulkResumeAnalysis } from '@/components/BulkResumeAnalysis';
import { useToast } from '@/hooks/use-toast';

const BulkResumeAnalysisPage: React.FC = () => {
  const { toast } = useToast();

  const handleAnalysisComplete = (sessionId: string) => {
    toast({
      title: "Analysis Complete",
      description: "Resume analysis has been completed successfully!",
    });
  };

  return (
    <RecruiterLayout>
      <div className="min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
          <BulkResumeAnalysis onAnalysisComplete={handleAnalysisComplete} />
        </div>
      </div>
    </RecruiterLayout>
  );
};

export default BulkResumeAnalysisPage;
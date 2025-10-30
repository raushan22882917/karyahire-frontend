import React from 'react';
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAssessmentSends } from '@/hooks/useAssessmentSends';
import { useJobTestsWithAssessmentStatus } from '@/hooks/useJobTests';

interface AttemptTestColumnProps {
  jobId: string;
  status: string;
  onTestClick: (test: any) => void;
}

const AttemptTestColumn: React.FC<AttemptTestColumnProps> = ({ jobId, status, onTestClick }) => {
  const { user } = useAuth();
  const { data: assessmentSends = [], isLoading: assessmentLoading } = useAssessmentSends();
  const { data: tests = [], isLoading: testsLoading } = useJobTestsWithAssessmentStatus(jobId);

  // Debug information
  console.log('AttemptTestColumn Debug:', {
    jobId,
    status,
    userId: user?.id,
    assessmentSends,
    tests,
    assessmentLoading,
    testsLoading
  });

  // Check if user has been sent an assessment for this specific job
  const hasAssessmentForJob = assessmentSends.some(
    assessment => assessment.job_id === jobId && assessment.user_id === user?.id
  );

  console.log('hasAssessmentForJob:', hasAssessmentForJob);

  // Only show tests when user has been sent an assessment for this job
  if (!hasAssessmentForJob) {
    return (
      <div className="text-gray-500 text-sm">
        <div>No assessment sent</div>
        <div className="text-xs">Job: {jobId}</div>
        <div className="text-xs">User: {user?.id}</div>
        <div className="text-xs">Assessments: {assessmentSends.length}</div>
      </div>
    );
  }

  if (assessmentLoading || testsLoading) {
    return <div className="text-gray-400 text-sm">Loading...</div>;
  }

  if (tests.length === 0) {
    return <div className="text-gray-500 text-sm">No tests assigned</div>;
  }

  const test = tests[0]; // Show the first test if multiple exist

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        size="sm"
        className="w-full bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20 hover:border-orange-500/50"
        onClick={() => onTestClick(test)}
      >
        <FileText className="h-3 w-3 mr-1" />
        Attempt Test
      </Button>
      <div className="text-xs text-gray-400 text-center">
        {test.test_type}
      </div>
    </div>
  );
};

export default AttemptTestColumn;

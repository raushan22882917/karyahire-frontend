import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Target, FileText, Calendar, User, Building, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { JobTest } from '@/hooks/useJobTests';

interface TestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  test: JobTest | null;
  jobTitle?: string;
  companyName?: string;
}

export const TestDetailsModal: React.FC<TestDetailsModalProps> = ({
  isOpen,
  onClose,
  test,
  jobTitle,
  companyName,
}) => {
  if (!test) return null;

  const getTestTypeColor = (type: string) => {
    switch (type) {
      case 'aptitude':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'mcq':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'technical':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  const getTestTypeIcon = (type: string) => {
    switch (type) {
      case 'aptitude':
        return <Target className="h-4 w-4" />;
      case 'mcq':
        return <CheckCircle className="h-4 w-4" />;
      case 'technical':
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isTestActive = () => {
    const now = new Date();
    const startDate = new Date(test.start_date);
    const endDate = new Date(test.end_date);
    return now >= startDate && now <= endDate;
  };

  const getTestStatus = () => {
    const now = new Date();
    const startDate = new Date(test.start_date);
    const endDate = new Date(test.end_date);

    if (now < startDate) {
      return { status: 'upcoming', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30', icon: <Clock className="h-4 w-4" /> };
    } else if (now > endDate) {
      return { status: 'expired', color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: <XCircle className="h-4 w-4" /> };
    } else {
      return { status: 'active', color: 'bg-green-500/10 text-green-400 border-green-500/30', icon: <CheckCircle className="h-4 w-4" /> };
    }
  };

  const testStatus = getTestStatus();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900/95 border-gray-700/50">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
            <FileText className="h-6 w-6 text-orange-400" />
            {test.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Test Overview Card */}
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-400" />
                Test Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Job and Company Info */}
              {(jobTitle || companyName) && (
                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <Building className="h-4 w-4 text-orange-400" />
                    <span className="font-medium">Job Position</span>
                  </div>
                  <div className="text-white font-semibold">{jobTitle || 'N/A'}</div>
                  {companyName && (
                    <div className="text-gray-400 text-sm">{companyName}</div>
                  )}
                </div>
              )}

              {/* Test Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    {getTestTypeIcon(test.test_type)}
                    <span className="font-medium">Test Type</span>
                  </div>
                  <Badge className={getTestTypeColor(test.test_type)}>
                    {test.test_type.charAt(0).toUpperCase() + test.test_type.slice(1)}
                  </Badge>
                </div>

                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <Clock className="h-4 w-4 text-orange-400" />
                    <span className="font-medium">Duration</span>
                  </div>
                  <div className="text-white font-semibold">{test.duration_minutes} minutes</div>
                </div>

                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <Target className="h-4 w-4 text-orange-400" />
                    <span className="font-medium">Passing Score</span>
                  </div>
                  <div className="text-white font-semibold">{test.passing_score}%</div>
                </div>

                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <AlertCircle className="h-4 w-4 text-orange-400" />
                    <span className="font-medium">Max Attempts</span>
                  </div>
                  <div className="text-white font-semibold">{test.max_attempts}</div>
                </div>
              </div>

              {/* Test Status */}
              <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                <div className="flex items-center gap-2 text-gray-300 mb-2">
                  {testStatus.icon}
                  <span className="font-medium">Test Status</span>
                </div>
                <Badge className={testStatus.color}>
                  {testStatus.status.charAt(0).toUpperCase() + testStatus.status.slice(1)}
                </Badge>
              </div>

              {/* Description */}
              {test.description && (
                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="text-gray-300 mb-2 font-medium">Description</div>
                  <p className="text-white text-sm leading-relaxed">{test.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Test Schedule Card */}
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-orange-400" />
                Test Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <Calendar className="h-4 w-4 text-green-400" />
                    <span className="font-medium">Start Date</span>
                  </div>
                  <div className="text-white font-semibold">{formatDate(test.start_date)}</div>
                </div>

                <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                  <div className="flex items-center gap-2 text-gray-300 mb-2">
                    <Calendar className="h-4 w-4 text-red-400" />
                    <span className="font-medium">End Date</span>
                  </div>
                  <div className="text-white font-semibold">{formatDate(test.end_date)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Questions Preview */}
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="h-5 w-4 text-orange-400" />
                Test Questions Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-gray-300 text-sm">
                  This test contains <span className="text-white font-semibold">{test.questions.length}</span> questions.
                </div>
                
                {test.questions.length > 0 && (
                  <div className="p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
                    <div className="text-gray-300 mb-3 font-medium">Sample Questions:</div>
                    <div className="space-y-3">
                      {test.questions.slice(0, 3).map((question, index) => (
                        <div key={index} className="p-3 bg-gray-800/50 rounded-lg border border-gray-600/50">
                          <div className="text-white font-medium mb-2">
                            Q{index + 1}: {question.question || 'Question text not available'}
                          </div>
                          {question.options && question.options.length > 0 && (
                            <div className="text-gray-400 text-sm">
                              Options: {question.options.length} available
                            </div>
                          )}
                          <div className="text-gray-400 text-sm">
                            Points: {question.points || 1}
                          </div>
                        </div>
                      ))}
                    </div>
                    {test.questions.length > 3 && (
                      <div className="text-center text-gray-400 text-sm mt-3">
                        ... and {test.questions.length - 3} more questions
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700/50">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-gray-600/50 text-gray-200 hover:bg-gray-700/50"
            >
              Close
            </Button>
            
            {isTestActive() && (
              <Button
                className="bg-orange-500 hover:bg-orange-600 text-white"
                onClick={() => {
                  // Navigate to take test page
                  window.location.href = `/take-test/${test.id}`;
                }}
              >
                Start Test
              </Button>
            )}
            
            {!isTestActive() && testStatus.status === 'upcoming' && (
              <Button
                variant="outline"
                className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                disabled
              >
                Test Not Started Yet
              </Button>
            )}
            
            {!isTestActive() && testStatus.status === 'expired' && (
              <Button
                variant="outline"
                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                disabled
              >
                Test Expired
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

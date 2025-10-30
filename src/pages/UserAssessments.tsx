import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, FileText, Target, Calendar, User, Building, Play, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useAllJobTestsForUser } from '@/hooks/useJobTests';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const UserAssessments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: assessments = [], isLoading, refetch } = useAllJobTestsForUser();
  const [startingTest, setStartingTest] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'in_progress':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'expired':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <AlertCircle className="h-4 w-4" />;
      case 'in_progress':
        return <Clock className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'expired':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'sent':
        return 'Assessment Sent';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'expired':
        return 'Expired';
      default:
        return 'Unknown';
    }
  };

  const isAssessmentExpired = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  const handleStartTest = async (testId: string) => {
    setStartingTest(testId);
    try {
      // Navigate to the test taking page
      navigate(`/take-test/${testId}`);
    } catch (error) {
      console.error('Error starting test:', error);
      toast({
        title: "Error",
        description: "Failed to start the assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setStartingTest(null);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded w-1/3 mb-6"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Assessments</h1>
          <p className="text-gray-400">
            View and complete assessments sent by recruiters
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {assessments.length}
                  </p>
                  <p className="text-sm text-gray-400">Total Assessments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-yellow-500/20 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {assessments.filter(a => a.assessment_status === 'sent').length}
                  </p>
                  <p className="text-sm text-gray-400">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {assessments.filter(a => a.assessment_status === 'completed').length}
                  </p>
                  <p className="text-sm text-gray-400">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <XCircle className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {assessments.filter(a => isAssessmentExpired(a.end_date)).length}
                  </p>
                  <p className="text-sm text-gray-400">Expired</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assessments List */}
        {assessments.length === 0 ? (
          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-8 text-center">
              <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">
                No Assessments Yet
              </h3>
              <p className="text-gray-500 mb-4">
                You haven't received any assessments from recruiters yet.
              </p>
              <Button
                onClick={() => navigate('/')}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Browse Jobs
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {assessments.map((assessment) => {
              const isExpired = isAssessmentExpired(assessment.end_date);
              const canStart = assessment.assessment_status === 'sent' && !isExpired;
              
              return (
                <Card key={assessment.id} className="bg-gray-800/50 border-gray-700 hover:border-gray-600 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-white mb-2">
                              {assessment.title}
                            </h3>
                            {assessment.description && (
                              <p className="text-gray-400 mb-3 line-clamp-2">
                                {assessment.description}
                              </p>
                            )}
                          </div>
                          <Badge className={getStatusColor(assessment.assessment_status)}>
                            <div className="flex items-center space-x-2">
                              {getStatusIcon(assessment.assessment_status)}
                              <span>{getStatusLabel(assessment.assessment_status)}</span>
                            </div>
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <Target className="h-4 w-4" />
                            <span>Type: {assessment.test_type}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <Clock className="h-4 w-4" />
                            <span>Duration: {formatDuration(assessment.duration_minutes)}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <Calendar className="h-4 w-4" />
                            <span>Due: {formatDate(assessment.end_date)}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <FileText className="h-4 w-4" />
                            <span>{assessment.questions?.length || 0} Questions</span>
                          </div>
                        </div>

                        {assessment.assessment_sent_at && (
                          <div className="text-sm text-gray-500 mb-3">
                            Sent on: {formatDate(assessment.assessment_sent_at)}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        {canStart ? (
                          <Button
                            onClick={() => handleStartTest(assessment.id)}
                            disabled={startingTest === assessment.id}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                          >
                            {startingTest === assessment.id ? (
                              <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Starting...</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <Play className="h-4 w-4" />
                                <span>Start Assessment</span>
                              </div>
                            )}
                          </Button>
                        ) : assessment.assessment_status === 'completed' ? (
                          <Button
                            onClick={() => navigate(`/test-results/${assessment.id}`)}
                            variant="outline"
                            className="border-green-500 text-green-400 hover:bg-green-500/10"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            View Results
                          </Button>
                        ) : isExpired ? (
                          <Button
                            disabled
                            variant="outline"
                            className="border-red-500 text-red-400 opacity-50"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Expired
                          </Button>
                        ) : (
                          <Button
                            disabled
                            variant="outline"
                            className="border-gray-500 text-gray-400 opacity-50"
                          >
                            <Clock className="h-4 w-4 mr-2" />
                            In Progress
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserAssessments;

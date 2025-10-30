import React from 'react';
import { useAllApplications, ApplicationWithJobData } from '@/hooks/useAllApplications';
import { useAssessmentSends } from '@/hooks/useAssessmentSends';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Building2, MapPin, Briefcase, CheckCircle2, Clock, X, FileText, AlertCircle } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

interface ApplicationsTabProps {
  onTabChange: (tab: string) => void;
  onTestClick?: (test: any) => void;
}

const ApplicationsTab = ({ onTabChange, onTestClick }: ApplicationsTabProps) => {
  const { data: applications, isLoading, error } = useAllApplications();
  const { data: assessmentSends = [], isLoading: assessmentLoading } = useAssessmentSends();

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Recently';
    try {
      const date = parseISO(dateString);
      return isValid(date) ? format(date, 'MMM dd, yyyy') : 'Recently';
    } catch {
      return 'Recently';
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'shortlisted':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'reviewed':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'shortlisted':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'rejected':
        return <X className="h-4 w-4" />;
      case 'reviewed':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  // Function to get assessment status for a specific application
  const getAssessmentStatus = (application: ApplicationWithJobData) => {
    if (!application.job_id) return null;
    
    const assessment = assessmentSends.find(
      send => send.job_id === application.job_id
    );
    
    return assessment;
  };

  // Function to get assessment status badge
  const getAssessmentStatusBadge = (assessment: any) => {
    if (!assessment) {
      return (
        <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30 text-xs">
          <AlertCircle className="h-3 w-3 mr-1" />
          No Assessment
        </Badge>
      );
    }

    const assessmentDate = assessment.sent_at ? formatDate(assessment.sent_at) : '';

    switch (assessment.send_status) {
      case 'sent':
        return (
          <div className="flex items-center gap-2">
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
              <FileText className="h-3 w-3 mr-1" />
              Assessment Sent {assessmentDate && `(${assessmentDate})`}
            </Badge>
            <Button
              size="sm"
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs h-6 px-3"
              onClick={() => onTestClick && onTestClick({ 
                id: assessment.test_id, 
                job_id: assessment.job_id,
                type: 'assessment'
              })}
            >
              Take Assessment
            </Button>
          </div>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
            <Clock className="h-3 w-3 mr-1" />
            Assessment Pending {assessmentDate && `(${assessmentDate})`}
          </Badge>
        );
      case 'completed':
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Assessment Completed {assessmentDate && `(${assessmentDate})`}
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30 text-xs">
            <AlertCircle className="h-3 w-3 mr-1" />
            {assessment.send_status} {assessmentDate && `(${assessmentDate})`}
          </Badge>
        );
    }
  };

  if (isLoading || assessmentLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-red-400 mb-2">Error Loading Applications</h3>
          <p className="text-gray-400">Unable to load your applications. Please try again later.</p>
        </div>
      </div>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-800/60 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-300 mb-2">No Applications Yet</h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            You haven't applied to any jobs or internships yet. Start exploring opportunities and apply to positions that match your skills.
          </p>
          <div className="flex gap-3 justify-center">
            <Button 
              onClick={() => onTabChange('overview')}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Browse Jobs
            </Button>
            <Button 
              variant="outline"
              onClick={() => onTabChange('resume')}
              className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/50"
            >
              Upload Resume
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">My Applications</h2>
          <p className="text-gray-400">
            Track your job and internship applications
          </p>
        </div>
        <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
          {applications.length} {applications.length === 1 ? 'Application' : 'Applications'}
        </Badge>
      </div>

      {/* Assessment Summary */}
      {assessmentSends.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-800/30 rounded-lg border border-gray-700/50">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">
              {assessmentSends.filter(a => a.send_status === 'sent').length}
            </div>
            <div className="text-sm text-gray-400">Assessments Sent</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {assessmentSends.filter(a => a.send_status === 'pending').length}
            </div>
            <div className="text-sm text-gray-400">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">
              {assessmentSends.filter(a => a.send_status === 'completed').length}
            </div>
            <div className="text-sm text-gray-400">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-400">
              {applications.length - assessmentSends.length}
            </div>
            <div className="text-sm text-gray-400">No Assessment</div>
          </div>
        </div>
      )}

      {/* Applications List */}
      <div className="space-y-4">
        {applications.map((application) => {
          const jobData = application.job_data;
          const isInternship = application.job_category === 'internship';
          
          if (!jobData) return null;

          const assessment = getAssessmentStatus(application);

          return (
            <Card key={application.id} className="bg-gray-800/50 border border-gray-700/50 hover:border-orange-500/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {/* Company Logo */}
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500/90 to-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 border border-orange-500/30">
                        {jobData.companies?.name?.charAt(0) || jobData.company?.charAt(0) || 'C'}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        {/* Job Title and Company */}
                        <div className="mb-2">
                          <h3 className="text-lg font-semibold text-gray-100">
                            {jobData.title}
                          </h3>
                          <p className="text-orange-300/90 font-medium flex items-center">
                            <Building2 className="h-4 w-4 mr-1.5 flex-shrink-0" />
                            <span className="truncate">{jobData.companies?.name || jobData.company || 'Company'}</span>
                          </p>
                        </div>

                        {/* Job Details */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-3">
                          {jobData.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-orange-400/80" />
                              <span>{jobData.location}</span>
                            </div>
                          )}
                          {jobData.position && (
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="h-3.5 w-3.5 text-orange-400/80" />
                              <span>{jobData.position}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-orange-400/80" />
                            <span>Applied {formatDate(application.applied_at)}</span>
                          </div>
                        </div>

                        {/* Application Status */}
                        <div className="flex items-center gap-3">
                          <Badge className={`${getStatusColor(application.status)} text-xs font-medium flex items-center gap-1.5`}>
                            {getStatusIcon(application.status)}
                            {application.status?.charAt(0).toUpperCase() + application.status?.slice(1) || 'Pending'}
                          </Badge>
                          
                          {/* Take Test Button for Review Status */}
                          {application.status?.toLowerCase() === 'review' && (
                            <Button
                              size="sm"
                              className="bg-orange-500 hover:bg-orange-600 text-white text-xs h-6 px-3"
                              onClick={() => onTestClick && onTestClick(application)}
                            >
                              Take Test
                            </Button>
                          )}
                          
                          {isInternship && (
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
                              Internship
                            </Badge>
                          )}
                          
                          {application.skill_match_percentage && (
                            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                              {application.skill_match_percentage}% Match
                            </Badge>
                          )}

                          {/* Assessment Status */}
                          {getAssessmentStatusBadge(assessment)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ApplicationsTab;

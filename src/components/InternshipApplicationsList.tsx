import React from 'react';
import { useInternshipApplications } from '@/hooks/useInternshipApplications';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Building, Clock, DollarSign } from 'lucide-react';

interface InternshipApplicationsListProps {
  userId?: string;
}

export const InternshipApplicationsList: React.FC<InternshipApplicationsListProps> = ({ userId }) => {
  const { data: applications, isLoading, error } = useInternshipApplications(userId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-600 text-center">
            Error loading internship applications: {error.message}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-gray-500 text-center">
            No internship applications found.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'shortlisted':
        return 'bg-green-100 text-green-800';
      case 'accepted':
        return 'bg-emerald-100 text-emerald-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Internship Applications</h2>
        <Badge variant="secondary">
          {applications.length} application{applications.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {applications.map((application) => (
        <Card key={application.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">
                  {application.internship?.title || 'Internship Title Not Available'}
                </CardTitle>
                <CardDescription className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Building className="h-4 w-4" />
                    {application.internship?.companies?.name || application.internship?.company || 'Company N/A'}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    {application.internship?.location || 'Location N/A'}
                  </div>
                </CardDescription>
              </div>
              <Badge className={getStatusColor(application.status)}>
                {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Applied: {formatDate(application.applied_at)}</span>
              </div>
              
              {application.internship?.duration && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Duration: {application.internship.duration}</span>
                </div>
              )}
              
              {application.internship?.stipend && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <DollarSign className="h-4 w-4" />
                  <span>Stipend: ${application.internship.stipend}</span>
                </div>
              )}
              
              {application.skill_match_percentage && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">Skill Match:</span>
                  <span className={`font-bold ${
                    application.skill_match_percentage >= 80 ? 'text-green-600' :
                    application.skill_match_percentage >= 60 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {application.skill_match_percentage}%
                  </span>
                </div>
              )}
            </div>

            {application.cover_letter && (
              <div className="mb-4">
                <h4 className="font-medium text-sm text-gray-700 mb-2">Cover Letter:</h4>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {application.cover_letter}
                </p>
              </div>
            )}

            {application.recruiter_feedback && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-sm text-blue-700 mb-2">Recruiter Feedback:</h4>
                <p className="text-sm text-blue-600">
                  {application.recruiter_feedback}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              {application.resume_url && (
                <Button variant="outline" size="sm" asChild>
                  <a href={application.resume_url} target="_blank" rel="noopener noreferrer">
                    View Resume
                  </a>
                </Button>
              )}
              
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

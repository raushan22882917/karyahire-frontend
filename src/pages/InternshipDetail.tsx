
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInternship } from '@/hooks/useInternships';
import Navigation from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, MapPin, DollarSign, Clock, Users, Building, GraduationCap, CheckCircle, ArrowLeft, Briefcase, Star, Target } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

const InternshipDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: internship, isLoading, error } = useInternship(id!);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading internship details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !internship) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Internship Not Found</h2>
            <p className="text-gray-600 mb-4">The internship you're looking for doesn't exist or has been removed.</p>
            <Link to="/internship">
              <Button className="bg-blue-500 hover:bg-blue-600">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Internships
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return isValid(date) ? format(date, 'PPP') : 'Not specified';
    } catch {
      return 'Not specified';
    }
  };

  const formatSalary = (min: number, max: number, type: string) => {
    if (!min && !max) return 'Not disclosed';
    if (min && max) {
      return `₹${min.toLocaleString()} - ₹${max.toLocaleString()} ${type}`;
    }
    if (min) {
      return `₹${min.toLocaleString()}+ ${type}`;
    }
    return `Up to ₹${max.toLocaleString()} ${type}`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link to="/internship">
          <Button variant="outline" className="mb-6 border-blue-500 text-blue-500 hover:bg-blue-50">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Internships
          </Button>
        </Link>

        {/* Header Card */}
        <Card className="mb-8 border-l-4 border-l-blue-500">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20 border-2 border-gray-200">
                  <AvatarImage 
                    src={undefined} 
                    alt={`${internship.company} logo`} 
                  />
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xl font-semibold">
                    {getInitials(internship.company)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-3xl text-gray-900 mb-2">
                    {internship.title}
                  </CardTitle>
                  <CardDescription className="text-xl text-gray-600 mb-3">
                    {internship.company}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-4 text-gray-500">
                    <div className="flex items-center gap-1">
                      <Building className="h-4 w-4" />
                      <span className="font-medium">{internship.company}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{internship.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{internship.job_type}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      {internship.position}
                    </Badge>
                    <Badge variant="outline">
                      {internship.experience_level}
                    </Badge>
                    {internship.is_active && (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Apply Now
                </Button>
                <Button variant="outline">
                  <Star className="mr-2 h-4 w-4" />
                  Save Job
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Description */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-700 leading-relaxed">
                    {internship.description || 'No description provided for this internship.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            {internship.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 leading-relaxed">
                      {internship.requirements}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Skills Required */}
            {internship.skills_required && internship.skills_required.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Skills Required
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {internship.skills_required.map((skill, index) => (
                      <Badge key={index} variant="outline" className="bg-gray-50">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Benefits */}
            {internship.benefits && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 leading-relaxed">
                      {internship.benefits}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <Card>
              <CardHeader>
                <CardTitle>Internship Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-600">Salary</p>
                    <p className="font-medium text-gray-900">
                      {formatSalary(internship.salary_min, internship.salary_max, internship.salary_type)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-600">Posted On</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(internship.posted_date)}
                    </p>
                  </div>
                </div>

                {internship.deadline && (
                  <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                    <Clock className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-600">Application Deadline</p>
                      <p className="font-medium text-red-600">
                        {formatDate(internship.deadline)}
                      </p>
                    </div>
                  </div>
                )}

                {internship.education_required && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <GraduationCap className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-600">Education</p>
                      <p className="font-medium text-gray-900">
                        {internship.education_required}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Users className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-600">Experience Level</p>
                    <p className="font-medium text-gray-900">
                      {internship.experience_level || 'Not specified'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle>About Company</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3 mb-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage 
                      src={undefined} 
                      alt={`${internship.company} logo`} 
                    />
                    <AvatarFallback className="bg-gray-100 text-gray-600">
                      {getInitials(internship.company)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-medium text-gray-900">{internship.company}</h4>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {internship.location}
                    </p>
                  </div>
                </div>
                {internship.description && (
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {internship.description.length > 150 
                      ? `${internship.description.substring(0, 150)}...` 
                      : internship.description}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Apply Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button className="w-full bg-blue-600 hover:bg-blue-700" size="lg">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Apply for this Internship
                </Button>
                <Button variant="outline" className="w-full">
                  <Star className="mr-2 h-4 w-4" />
                  Save Internship
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipDetail;

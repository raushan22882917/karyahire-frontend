import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Clock, DollarSign, Building2, GraduationCap, Target, ArrowLeft, Calendar, Users, Briefcase, Star } from "lucide-react";
import Navigation from "@/components/Navigation";
import { supabase } from "@/integrations/supabase/client";
import { useSkillMatch, calculateSkillMatch } from "@/hooks/useSkillMatch";
import SkillMatchBadge from "@/components/SkillMatchBadge";
import JobMatchAnalysis from "@/components/JobMatchAnalysis";
import { Job } from "@/hooks/useJobs";

const JobDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { data: userSkills } = useSkillMatch();

  useEffect(() => {
    fetchJobDetail();
  }, [id]);

  const fetchJobDetail = async () => {
    if (!id) return;

    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          companies (
            id,
            name,
            logo_url,
            location
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setJob(data as Job);
    } catch (error) {
      console.error('Error fetching job detail:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatSalary = (min: number | null, max: number | null, type: string | null) => {
    if (!min || !max) return 'Not specified';
    return `₹${min.toLocaleString()} - ₹${max.toLocaleString()} ${type || 'monthly'}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Recently posted';
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Posted today';
    if (diffInDays === 1) return 'Posted yesterday';
    return `Posted ${diffInDays} days ago`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Job Not Found</h2>
            <p className="text-gray-600 mb-4">The job you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => navigate('/jobs')} className="bg-blue-500 hover:bg-blue-600">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Jobs
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const skillMatchPercentage = userSkills && job?.skills_required 
    ? calculateSkillMatch(userSkills, job.skills_required)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button 
          onClick={() => navigate('/jobs')} 
          variant="outline" 
          className="mb-6 border-blue-500 text-blue-500 hover:bg-blue-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>

        {/* Header Card */}
        <Card className="mb-8 border-l-4 border-l-blue-500">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 bg-blue-100 rounded-lg flex items-center justify-center">
                  {job?.companies?.logo_url ? (
                    <img
                      src={job.companies.logo_url}
                      alt={`${job.companies.name} logo`}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <Building2 className="h-10 w-10 text-blue-500" />
                  )}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-3xl text-gray-900 mb-2">{job?.title}</CardTitle>
                  <CardDescription className="text-xl text-gray-600 mb-3">
                    {job?.companies?.name || 'Company Name'}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-4 text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{job?.location || 'Location not specified'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(job?.posted_date)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{job?.job_type}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {userSkills && job?.skills_required && (
                  <SkillMatchBadge matchPercentage={skillMatchPercentage} />
                )}
                <Badge className="bg-blue-500 text-white text-center">
                  {job?.job_type}
                </Badge>
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                  <Star className="h-4 w-4 mr-2" />
                  Apply Now
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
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
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {job?.description || 'Job description not available'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            {job?.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {job.requirements}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Required Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Required Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job?.skills_required?.map((skill, index) => {
                    const isMatched = userSkills?.some(userSkill => 
                      userSkill.toLowerCase().includes(skill.toLowerCase()) || 
                      skill.toLowerCase().includes(userSkill.toLowerCase())
                    );
                    
                    return (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className={isMatched 
                          ? "border-green-400 text-green-700 bg-green-50" 
                          : "border-blue-400 text-blue-600 bg-blue-50"
                        }
                      >
                        {skill}
                        {isMatched && <span className="ml-1">✓</span>}
                      </Badge>
                    );
                  }) || <p className="text-gray-500">No specific skills listed</p>}
                </div>
              </CardContent>
            </Card>

            {/* Benefits */}
            {job?.benefits && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {job.benefits}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">Salary</p>
                    <p className="text-gray-600">{formatSalary(job?.salary_min, job?.salary_max, job?.salary_type)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">Experience</p>
                    <p className="text-gray-600">{job?.experience_level || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <GraduationCap className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">Education</p>
                    <p className="text-gray-600">{job?.education_required || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Briefcase className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">Job Type</p>
                    <p className="text-gray-600">{job?.job_type}</p>
                  </div>
                </div>
                {job?.deadline && (
                  <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                    <Calendar className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="font-medium text-gray-900">Application Deadline</p>
                      <p className="text-red-600">{new Date(job.deadline).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle>About Company</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{job?.companies?.name || 'Company'}</h4>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job?.companies?.location || job?.location}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white" size="lg">
                  <Star className="h-4 w-4 mr-2" />
                  Apply Now
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full border-blue-500 text-blue-500 hover:bg-blue-50">
                      <Target className="h-4 w-4 mr-2" />
                      View Match Analysis
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Job Match Analysis</DialogTitle>
                      <DialogDescription>
                        See how well your profile matches this job opportunity
                      </DialogDescription>
                    </DialogHeader>
                    <JobMatchAnalysis
                      jobId={job?.id || ''}
                      jobTitle={job?.title}
                      companyName={job?.companies?.name}
                    />
                  </DialogContent>
                </Dialog>
                <Button variant="outline" className="w-full">
                  Save Job
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;

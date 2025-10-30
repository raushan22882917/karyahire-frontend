import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  X, 
  Briefcase, 
  Sparkles, 
  Maximize2, 
  Calendar,
  Edit
} from "lucide-react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { env } from "@/config/env";
import axios from "axios";
import aiIcon from '/public/ai.png';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { JobSchedulerDialog } from "@/components/JobSchedulerDialog";

const PostJob = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [editDescOpen, setEditDescOpen] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [generatingRequirements, setGeneratingRequirements] = useState(false);
  const [editRequirementsOpen, setEditRequirementsOpen] = useState(false);
  const [requirementsDraft, setRequirementsDraft] = useState("");
  const [schedulerOpen, setSchedulerOpen] = useState(false);

  // Check if editing
  const editJob = location.state?.editJob;

  const [formData, setFormData] = useState({
    jobCategory: editJob?.category || '',
    title: editJob?.title || '',
    position: editJob?.position || '',
    company: editJob?.company || userProfile?.company_name || '',
    location: editJob?.location || '',
    jobType: editJob?.job_type || '',
    experienceLevel: editJob?.experience_level || '',
    salaryMin: editJob?.salary_min?.toString() || '',
    salaryMax: editJob?.salary_max?.toString() || '',
    salaryType: editJob?.salary_type || 'monthly',
    description: editJob?.description || '',
    requirements: editJob?.requirements || '',
    benefits: editJob?.benefits || '',
    skillsRequired: editJob?.skills_required || [],
    educationRequired: editJob?.education_required || '',
    deadline: editJob?.deadline ? editJob.deadline.split('T')[0] : ''
  });

  const [newSkill, setNewSkill] = useState('');

  const jobCategories = [
    { value: 'jobs', label: 'Jobs' },
    { value: 'internship', label: 'Internships' },
    { value: 'remote', label: 'Remote Jobs' },
  ];

  const experienceLevels = [
    'Intern',
    'Fresher',
    '1+ Year Experience',
    '2+ Years Experience',
    '3+ Years Experience',
    '5+ Years Experience',
    '7+ Years Experience',
    '10+ Years Experience'
  ];

  const jobTypes = [
    'Full-time',
    'Part-time',
    'Contract',
    'Internship',
    'Freelance',
    'Remote',
    'Hybrid'
  ];

  const educationLevels = [
    'High School',
    'Associate Degree',
    'Bachelor\'s Degree',
    'Master\'s Degree',
    'PhD',
    'Professional Certification',
    'No Formal Education Required'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skillsRequired.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter(skill => skill !== skillToRemove)
    }));
  };

  const getTableName = (category: string) => {
    switch (category) {
      case 'jobs':
        return 'jobs';
      case 'internship':
        return 'internship';

      case 'government':
        return 'jobs'; // Government jobs go to main jobs table
      default:
        return 'jobs';
    }
  };

  const handlePreview = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setShowPreview(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If we're not in preview mode, show the preview
    if (!showPreview) {
      setShowPreview(true);
      return;
    }

    // If we're submitting the form
    setLoading(true);
    setError('');

    try {
      if (!user) {
        setError('You must be logged in to post a job');
        return;
      }

      if (userProfile?.role !== 'recruiter') {
        setError('Only recruiters can post jobs');
        return;
      }

      if (!formData.jobCategory) {
        setError('Please select a job category');
        return;
      }

      // Get or create company_id from companies table
      let companyId: string | null = null;
      if (formData.company) {
        const { data: existingCompany, error: findError } = await supabase
          .from('companies')
          .select('id')
          .eq('name', formData.company)
          .single();
        if (findError && findError.code !== 'PGRST116') {
          throw findError;
        }
        if (existingCompany) {
          companyId = existingCompany.id;
        } else {
          const { data: newCompany, error: createError } = await supabase
            .from('companies')
            .insert({
              name: formData.company,
              description: `Company posting jobs on ${formData.company}`,
              location: formData.location || null,
              company_type: 'Technology'
            })
            .select('id')
            .single();
          if (createError) {
            throw createError;
          }
          companyId = newCompany.id;
        }
      }

      const tableName = getTableName(formData.jobCategory);
      const jobData = {
        recruiter_id: user.id,
        company_id: companyId,
        title: formData.title,
        position: formData.position,
        company: formData.company,
        location: formData.location,
        job_type: formData.jobType,
        experience_level: formData.experienceLevel,
        salary_min: formData.salaryMin ? parseInt(formData.salaryMin) : null,
        salary_max: formData.salaryMax ? parseInt(formData.salaryMax) : null,
        salary_type: formData.salaryType,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        skills_required: formData.skillsRequired.length > 0 ? formData.skillsRequired : null,
        education_required: formData.educationRequired,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        is_active: editJob ? editJob.is_active : true,
        posted_date: editJob ? editJob.posted_date : new Date().toISOString()
      };

      let dbError;
      if (editJob) {
        // Update existing job
        const { error: updateError } = await supabase
          .from(tableName)
          .update(jobData)
          .eq('id', editJob.id);
        dbError = updateError;
      } else {
        // Insert new job
        const { error: insertError } = await supabase
          .from(tableName)
          .insert(jobData);
        dbError = insertError;
      }

      if (dbError) {
        throw dbError;
      }

      toast({
        title: editJob ? 'Job Updated Successfully!' : 'Job Posted Successfully!',
        description: editJob
          ? `Your ${formData.jobCategory} posting has been updated.`
          : `Your ${formData.jobCategory} posting is now live and visible to candidates.`,
      });

      navigate('/recruiter-dashboard');
    } catch (err: any) {
      console.error('Error posting job:', err);
      setError(err.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
    }
  };



  // Function to call Groq API and update job description
  const handleGenerateDescription = async () => {
    setGeneratingDesc(true);
    try {
      const prompt = `\nGenerate a detailed and attractive job description for the following job posting:\n\nTitle: ${formData.title}\nPosition: ${formData.position}\nCompany: ${formData.company}\nLocation: ${formData.location}\nJob Type: ${formData.jobType}\nExperience Level: ${formData.experienceLevel}\nSalary Range: ${formData.salaryMin} - ${formData.salaryMax} (${formData.salaryType})\nSkills Required: ${formData.skillsRequired.join(', ')}\nEducation Required: ${formData.educationRequired}\nApplication Deadline: ${formData.deadline}\nRequirements: ${formData.requirements}\nBenefits: ${formData.benefits}\n\nPlease write a compelling job description that incorporates all of the above details. IMPORTANT: Do NOT use markdown formatting, asterisks, or bold text. Write in plain text only.\n`;
      const response = await axios.post(env.GROQ_API_URL || 'https://api.groq.com/v1/chat/completions', {
        model: 'llama3-70b-8192',
        messages: [
          { role: 'system', content: 'You are an expert HR assistant. Always write in plain text without any markdown formatting, asterisks, or special characters.' },
          { role: 'user', content: prompt }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      let aiDescription = response.data.choices[0].message.content;
      
      // Clean up any remaining markdown formatting
      aiDescription = aiDescription.replace(/\*\*/g, ''); // Remove bold markers
      aiDescription = aiDescription.replace(/\*/g, ''); // Remove single asterisks
      aiDescription = aiDescription.replace(/^#+\s+/gm, ''); // Remove heading markers
      aiDescription = aiDescription.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // Remove markdown links
      
      setFormData(prev => ({ ...prev, description: aiDescription }));
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to generate job description with AI.', variant: 'destructive' });
    } finally {
      setGeneratingDesc(false);
    }
  };

  // Function to call Groq API and update requirements
  const handleGenerateRequirements = async () => {
    setGeneratingRequirements(true);
    try {
      const prompt = `\nGenerate a detailed list of requirements for the following job posting:\n\nTitle: ${formData.title}\nPosition: ${formData.position}\nCompany: ${formData.company}\nLocation: ${formData.location}\nJob Type: ${formData.jobType}\nExperience Level: ${formData.experienceLevel}\nSkills Required: ${formData.skillsRequired.join(', ')}\nEducation Required: ${formData.educationRequired}\n\nPlease write a clear, bullet-pointed list of requirements for this job. IMPORTANT: Do NOT use markdown formatting, asterisks, or bold text. Write in plain text only with simple bullet points using dashes (-) or simple formatting.\n`;
      const response = await axios.post(env.GROQ_API_URL || 'https://api.groq.com/v1/chat/completions', {
        model: 'llama3-70b-8192',
        messages: [
          { role: 'system', content: 'You are an expert HR assistant. Always write in plain text without any markdown formatting, asterisks, or special characters. Use simple bullet points with dashes (-) for lists.' },
          { role: 'user', content: prompt }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      let aiRequirements = response.data.choices[0].message.content;
      
      // Clean up any remaining markdown formatting
      aiRequirements = aiRequirements.replace(/\*\*/g, ''); // Remove bold markers
      aiRequirements = aiRequirements.replace(/\*/g, ''); // Remove single asterisks
      aiRequirements = aiRequirements.replace(/^#+\s+/gm, ''); // Remove heading markers
      aiRequirements = aiRequirements.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // Remove markdown links
      
      setFormData(prev => ({ ...prev, requirements: aiRequirements }));
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to generate requirements with AI.', variant: 'destructive' });
    } finally {
      setGeneratingRequirements(false);
    }
  };

  // Redirect if not a recruiter
  if (userProfile && userProfile.role !== 'recruiter') {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full ">
          <RecruiterSidebar />
            <div className="max-w-2xl mx-auto px-4 py-8">
              <Card className="   shadow-sm">
                <CardContent className="p-8 text-center">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
                  <p className="text-gray-600 mb-6">Only recruiters can post jobs. Please contact support if you believe this is an error.</p>
                  <Button onClick={() => navigate('/dashboard')}>
                    Back to Dashboard
                  </Button>
                </CardContent>
              </Card>
            </div>
        </div>
      </SidebarProvider>
    );
  }

  // Preview Modal Component
  const PreviewModal = () => (
    <Dialog open={showPreview} onOpenChange={setShowPreview}>
      <DialogContent >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white">Job Preview</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="border-b border-orange-500/30 pb-6">
            <h2 className="text-3xl font-bold text-white">{formData.title}</h2>
            <div className="flex items-center gap-4 mt-2 text-orange-300">
              <span>{formData.company}</span>
              <span>•</span>
              <span>{formData.location}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="text-orange-400">Job Type</p>
              <p>{formData.jobType}</p>
            </div>
            <div className="space-y-2">
              <p className="text-orange-400">Experience Level</p>
              <p>{formData.experienceLevel}</p>
            </div>
            <div className="space-y-2">
              <p className="text-orange-400">Salary</p>
              <p>{formData.salaryMin && formData.salaryMax 
                ? `$${formData.salaryMin} - $${formData.salaryMax} ${formData.salaryType}`
                : 'Not specified'}</p>
            </div>
            <div className="space-y-2">
              <p className="text-orange-400">Application Deadline</p>
              <p>{formData.deadline || 'Not specified'}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-white">Job Description</h3>
            <div className="prose prose-invert max-w-none">
              {formData.description.split('\n').map((paragraph, i) => (
                <p key={i} className="text-white">{paragraph}</p>
              ))}
            </div>
          </div>

          {formData.requirements && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Requirements</h3>
              <div className="prose prose-invert max-w-none">
                {formData.requirements.split('\n').map((item, i) => (
                  <p key={i} className="text-white">• {item}</p>
                ))}
              </div>
            </div>
          )}

          {formData.benefits && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Benefits</h3>
              <div className="prose prose-invert max-w-none">
                {formData.benefits.split('\n').map((item, i) => (
                  <p key={i} className="text-white">• {item}</p>
                ))}
              </div>
            </div>
          )}

          {formData.skillsRequired && formData.skillsRequired.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {formData.skillsRequired.map((skill, i) => (
                  <span key={i} className="bg-orange-500/20 text-orange-200 px-3 py-1 rounded-full text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="sm:justify-between">
          <Button 
            type="button" 
            variant="outline"
            onClick={() => setShowPreview(false)}
            className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
          >
            Back to Edit
          </Button>
          <Button 
            type="button"
            onClick={() => {
              setShowPreview(false);
              // Submit the form after a small delay to allow the modal to close
              setTimeout(() => {
                const form = document.querySelector('form');
                if (form) form.requestSubmit();
              }, 100);
            }}
            className="bg-orange-600 hover:bg-orange-700"
            disabled={loading}
          >
            {loading ? 'Posting...' : 'Confirm & Post Job'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <RecruiterSidebar />
        <div className="flex-1 overflow-auto">
          <div className="p-6 w-full max-w-7xl mx-auto">
            {/* Main Card with all content */}
            <div >
              {/* Simple Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-4">
                  <div className="p-3 bg-orange-500 rounded-xl">
                    <Briefcase className="h-8 w-8 text-white" />
                  </div>
                  {editJob ? 'Edit Job' : 'Post New Job'}
                </h1>
                <p className="text-gray-300 text-lg">
                  {editJob 
                    ? 'Update your job posting with the latest information'
                    : 'Fill out the information below to create your compelling job posting'
                  }
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                  {/* Left Column */}
                  <div className="space-y-8">
                    {/* Job Category */}
                    <div className="space-y-3">
                      <Label htmlFor="jobCategory" className="text-white font-semibold text-lg">
                        Job Category <span className="text-orange-400">*</span>
                      </Label>
                      <Select value={formData.jobCategory} onValueChange={(value) => handleInputChange('jobCategory', value)}>
                        <SelectTrigger className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg">
                          <SelectValue placeholder="Select job category" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-600 text-white">
                          {jobCategories.map((category) => (
                            <SelectItem 
                              key={category.value} 
                              value={category.value}
                              className="hover:bg-gray-600 text-white"
                            >
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Basic Job Info */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="title" className="text-white font-semibold text-lg">
                          Job Title <span className="text-orange-500">*</span>
                        </Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => handleInputChange('title', e.target.value)}
                          required
                          className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                          placeholder="e.g. Senior Frontend Developer"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="position" className="text-white font-semibold text-lg">
                          Position/Role <span className="text-orange-500">*</span>
                        </Label>
                        <Input
                          id="position"
                          value={formData.position}
                          onChange={(e) => handleInputChange('position', e.target.value)}
                          required
                          className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                          placeholder="e.g. Frontend Developer"
                        />
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="company" className="text-white font-semibold text-lg">
                          Company Name <span className="text-orange-500">*</span>
                        </Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => handleInputChange('company', e.target.value)}
                          required
                          className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                          placeholder="Company name"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="location" className="text-white font-semibold text-lg">
                          Location <span className="text-orange-500">*</span>
                        </Label>
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          required
                          className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                          placeholder="e.g. New York, NY or Remote"
                        />
                      </div>
                    </div>

                    {/* Job Type and Experience */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="jobType" className="text-white font-semibold text-lg">
                          Job Type <span className="text-orange-500">*</span>
                        </Label>
                        <Select value={formData.jobType} onValueChange={(value) => handleInputChange('jobType', value)}>
                          <SelectTrigger className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg">
                            <SelectValue placeholder="Select job type" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-700 border-gray-600 text-white">
                            {jobTypes.map((type) => (
                              <SelectItem 
                                key={type} 
                                value={type}
                                className="hover:bg-gray-600 text-white"
                              >
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="experienceLevel" className="text-white font-semibold text-lg">
                          Experience Level
                        </Label>
                        <Select value={formData.experienceLevel} onValueChange={(value) => handleInputChange('experienceLevel', value)}>
                          <SelectTrigger className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg">
                            <SelectValue placeholder="Select experience level" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-700 border-gray-600 text-white">
                            {experienceLevels.map((level) => (
                              <SelectItem 
                                key={level} 
                                value={level}
                                className="hover:bg-gray-600 text-white"
                              >
                                {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Salary Information */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label className="text-white font-semibold text-lg">
                          Salary Information
                        </Label>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="salaryMin" className="text-gray-300 text-sm">Minimum Salary</Label>
                            <Input
                              id="salaryMin"
                              type="number"
                              value={formData.salaryMin}
                              onChange={(e) => handleInputChange('salaryMin', e.target.value)}
                              className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                              placeholder="50000"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="salaryMax" className="text-gray-300 text-sm">Maximum Salary</Label>
                            <Input
                              id="salaryMax"
                              type="number"
                              value={formData.salaryMax}
                              onChange={(e) => handleInputChange('salaryMax', e.target.value)}
                              className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                              placeholder="80000"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="salaryType" className="text-gray-300 text-sm">Salary Type</Label>
                          <Select value={formData.salaryType} onValueChange={(value) => handleInputChange('salaryType', value)}>
                            <SelectTrigger className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg">
                              <SelectValue placeholder="Per" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-700 border-gray-600 text-white">
                              {['hourly', 'daily', 'weekly', 'monthly', 'yearly'].map((period) => (
                                <SelectItem 
                                  key={period}
                                  value={period}
                                  className="hover:bg-gray-600 text-white"
                                >
                                  {period.charAt(0).toUpperCase() + period.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Education and Deadline */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="educationRequired" className="text-white font-semibold text-lg">
                          Education Required
                        </Label>
                        <Select value={formData.educationRequired} onValueChange={(value) => handleInputChange('educationRequired', value)}>
                          <SelectTrigger className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg">
                            <SelectValue placeholder="Select education level" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-700 border-gray-600 text-white">
                            {educationLevels.map((level) => (
                              <SelectItem 
                                key={level} 
                                value={level}
                                className="hover:bg-gray-600 text-white"
                              >
                                {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="deadline" className="text-white font-semibold text-lg">
                          Application Deadline
                        </Label>
                        <Input
                          id="deadline"
                          type="date"
                          value={formData.deadline}
                          onChange={(e) => handleInputChange('deadline', e.target.value)}
                          className="bg-gray-700 border-gray-600 text-white h-12 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-8">
                    {/* Skills Required */}
                    <div className="space-y-4">
                      <Label className="text-white font-semibold text-lg">
                        Skills Required
                      </Label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {formData.skillsRequired.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="bg-orange-500/20 text-orange-200 border-orange-500/30 px-3 py-1">
                            {skill}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-2 p-0 h-4 w-4 hover:bg-orange-500/20 rounded-full"
                              onClick={() => removeSkill(skill)}
                            >
                              <X className="h-3 w-3 text-orange-300" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          placeholder="Add a required skill"
                          className="bg-gray-700 border-gray-600 text-white flex-1 h-12 rounded-lg"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        />
                        <Button type="button" onClick={addSkill} size="sm" className="bg-orange-600 hover:bg-orange-700 text-white px-4 h-12 rounded-lg">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Job Description */}
                    <div className="space-y-4">
                      <Label htmlFor="description" className="text-white font-semibold text-lg">
                        Job Description <span className="text-orange-500">*</span>
                      </Label>
                      <div className="flex gap-3 items-center mb-3">
                         <button
                           type="button"
                           onClick={handleGenerateDescription}
                           disabled={generatingDesc || !formData.title || !formData.position}
                           aria-label="Generate AI Description"
                           className={`p-2  transition-all duration-300 ${generatingDesc ? 'cursor-wait' : 'cursor-pointer'}`}
                         >
                           <img
                             src={aiIcon}
                             alt="AI"
                             className={`h-6 w-6 transition-transform ${generatingDesc ? 'animate-spin-slow' : ''}`}
                             style={{ display: 'block' }}
                           />
                         </button>
                         <Button
                           type="button"
                           size="sm"
                           variant="outline"
                           className=" "
                           onClick={() => { setDescDraft(formData.description); setEditDescOpen(true); }}
                         >
                           <Edit className="h-4 w-4" />
                         </Button>
                         <style>{`
                           @keyframes spin-slow {
                             0% { transform: rotate(0deg); }
                             100% { transform: rotate(360deg); }
                           }
                           .animate-spin-slow {
                             animation: spin-slow 1s linear infinite;
                           }
                         `}</style>
                      </div>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        required
                        className="bg-gray-700 border-gray-600 text-white min-h-[120px] rounded-lg"
                        placeholder="Describe the role, responsibilities, and what makes this opportunity exciting. (e.g. Experience, Skills, Education, etc.) use ai of karyahire to generate the description"
                      />
                    </div>

                    {/* Requirements */}
                    <div className="space-y-4">
                      <Label htmlFor="requirements" className="text-white font-semibold text-lg">
                        Requirements
                      </Label>
                      <div className="flex gap-3 items-center mb-3">
                         <button
                           type="button"
                           onClick={handleGenerateRequirements}
                           disabled={generatingRequirements || !formData.title || !formData.position}
                           aria-label="Generate AI Requirements"
                           className={`p-2 transition-all duration-300 ${generatingRequirements ? 'cursor-wait' : 'cursor-pointer'}`}
                         >
                           <img
                             src={aiIcon}
                             alt="AI"
                             className={`h-6 w-6 transition-transform ${generatingRequirements ? 'animate-spin-slow' : ''}`}
                             style={{ display: 'block' }}
                           />
                         </button>
                         <Button
                           type="button"
                           size="sm"
                           variant="outline"
                           className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300 hover:border-orange-400"
                           onClick={() => {
                             setRequirementsDraft(formData.requirements);
                             setEditRequirementsOpen(true);
                           }}
                         >
                           <Edit className="h-4 w-4" />
                         </Button>
                       </div>
                       <Textarea
                         id="requirements"
                         value={formData.requirements}
                         onChange={(e) => handleInputChange('requirements', e.target.value)}
                         className="min-h-[100px] bg-gray-700 border-gray-600 text-white rounded-lg"
                         placeholder="List the requirements for this position. (e.g. Experience, Skills, Education, etc.) use ai of karyahire to generate the requirements"
                       />
                     </div>

                    {/* Benefits */}
                    <div className="space-y-4">
                      <Label htmlFor="benefits" className="text-white font-semibold text-lg">
                        Benefits & Perks
                      </Label>
                      <Textarea
                        id="benefits"
                        value={formData.benefits}
                        onChange={(e) => handleInputChange('benefits', e.target.value)}
                        className="min-h-[80px] bg-gray-700 border-gray-600 text-white rounded-lg"
                        placeholder="Health insurance, remote work, flexible hours, etc..."
                      />
                    </div>
                  </div>
                </div>

                {/* Job Scheduler Section */}
                {formData.title && (
                  <div className="pt-8 border-t border-gray-600">
                    <div className="flex items-center justify-between mb-6">
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white flex items-center gap-3">
                          <div className="p-2 bg-orange-500 rounded-lg">
                            <Calendar className="h-5 w-5 text-white" />
                          </div>
                          Job Scheduling
                        </h3>
                        <p className="text-gray-300">
                          Schedule interviews, assessments, and other job-related events
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setSchedulerOpen(true)}
                        className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300 hover:border-orange-400 px-6 py-3 rounded-lg font-medium"
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Job Events
                      </Button>
                    </div>
                  </div>
                )}

                {error && (
                  <Alert className="border-red-500/30 bg-red-500/10">
                    <AlertDescription className="text-red-300">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col sm:flex-row gap-4 pt-8">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/recruiter-dashboard')}
                    className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white hover:border-gray-500 py-3 px-6 rounded-lg font-medium"
                  >
                    Cancel
                  </Button>
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={handlePreview}
                      className="flex-1 border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300 hover:border-orange-400 py-3 px-6 rounded-lg font-medium"
                    >
                      <Maximize2 className="h-4 w-4 mr-2" />
                      Preview Job
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-6 rounded-lg"
                      disabled={loading}
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          {editJob ? 'Updating...' : 'Posting...'}
                        </div>
                      ) : (
                        editJob ? 'Update Job' : 'Post Job'
                      )}
                    </Button>
                  </div>
                </div>
              </form>

              {/* Edit Description Dialog */}
              <Dialog open={editDescOpen} onOpenChange={setEditDescOpen}>
                <DialogContent className="bg-gray-800 border border-gray-600 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white">Edit Job Description</DialogTitle>
                  </DialogHeader>
                  <Textarea
                    value={descDraft}
                    onChange={e => setDescDraft(e.target.value)}
                    className="min-h-[120px] bg-gray-700 border-gray-600 text-white rounded-lg"
                  />
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setEditDescOpen(false)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => { setFormData(prev => ({ ...prev, description: descDraft })); setEditDescOpen(false); }}
                      className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      Save
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Edit Requirements Dialog */}
              <Dialog open={editRequirementsOpen} onOpenChange={setEditRequirementsOpen}>
                <DialogContent className="bg-gray-800 border border-gray-600 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white">Edit Requirements</DialogTitle>
                  </DialogHeader>
                  <Textarea
                    value={requirementsDraft}
                    onChange={e => setRequirementsDraft(e.target.value)}
                    className="min-h-[100px] bg-gray-700 border-gray-600 text-white rounded-lg"
                  />
                  <DialogFooter className="gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setEditRequirementsOpen(false)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => { setFormData(prev => ({ ...prev, requirements: requirementsDraft })); setEditRequirementsOpen(false); }}
                      className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Job Scheduler Dialog */}
              <JobSchedulerDialog
                open={schedulerOpen}
                onOpenChange={setSchedulerOpen}
                jobId={editJob?.id || 'temp-job-id'}
                jobTitle={formData.title || 'New Job'}
              />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};
  
export default PostJob;

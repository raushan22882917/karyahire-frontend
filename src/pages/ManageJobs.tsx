
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { useAllJobs } from "@/hooks/useAllJobs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Eye, 
  Edit, 
  Copy, 
  Trash2, 
  Search, 
  Plus,
  Users,
  Calendar,
  DollarSign,
  MapPin,
  Power,
  PowerOff,
  AlertCircle
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { format, isPast } from "date-fns";
import aiIcon from '/public/ai.png';
import axios from 'axios';
import { env } from "@/config/env";

const ManageJobs = () => {
  const { data: jobs = [], isLoading } = useAllJobs();
  const [searchTerm, setSearchTerm] = useState("");
  // Set 'active' as the default tab
  const [activeTab, setActiveTab] = useState("active");
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [generatingDescId, setGeneratingDescId] = useState<string | null>(null);

  // Toggle job post status mutation
  const toggleJobStatusMutation = useMutation({
    mutationFn: async ({ jobId, category, newStatus }: { jobId: string; category: 'jobs' | 'internship'; newStatus: boolean }) => {
      let error = null;
      
      if (category === 'jobs') {
        const result = await supabase.from('jobs').update({ is_active: newStatus }).eq('id', jobId);
        error = result.error;
      } else if (category === 'internship') {
        const result = await supabase.from('internship').update({ is_active: newStatus }).eq('id', jobId);
        error = result.error;
      }
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-jobs'] });
      toast({
        title: "Success",
        description: "Job status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update job status",
        variant: "destructive",
      });
    },
  });

  // Duplicate job mutation
  const duplicateJobMutation = useMutation({
    mutationFn: async ({ job }: { job: any }) => {
      const { id, created_at, posted_date, ...jobData } = job;
      const duplicatedJob = {
        ...jobData,
        title: `${job.title} (Copy)`,
        is_active: false,
        posted_date: new Date().toISOString(),
      };

      let error = null;
      
      if (job.category === 'jobs') {
        const result = await supabase.from('jobs').insert(duplicatedJob);
        error = result.error;
      } else if (job.category === 'internship') {
        const result = await supabase.from('internship').insert(duplicatedJob);
        error = result.error;
      }
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-jobs'] });
      toast({
        title: "Success",
        description: "Job duplicated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to duplicate job",
        variant: "destructive",
      });
    },
  });

  // Delete job mutation
  const deleteJobMutation = useMutation({
    mutationFn: async ({ jobId, category }: { jobId: string; category: 'jobs' | 'internship' }) => {
      let error = null;
      
      if (category === 'jobs') {
        const result = await supabase.from('jobs').delete().eq('id', jobId);
        error = result.error;
      } else if (category === 'internship') {
        const result = await supabase.from('internship').delete().eq('id', jobId);
        error = result.error;
      }
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-jobs'] });
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete job",
        variant: "destructive",
      });
    },
  });

  const handleToggleStatus = (job: any) => {
    toggleJobStatusMutation.mutate({
      jobId: job.id,
      category: job.category,
      newStatus: !job.is_active
    });
  };

  const handleView = (job: any) => {
    const routeMap = {
      'jobs': `/job/${job.id}`,
      'internship': `/internship/${job.id}`
    };
    navigate(routeMap[job.category as keyof typeof routeMap] || `/job/${job.id}`);
  };

  const handleEdit = (job: any) => {
    // Navigate to edit page with job data
    navigate('/post-job', { state: { editJob: job } });
  };

  const handleDuplicate = (job: any) => {
    duplicateJobMutation.mutate({ job });
  };

  const handleDelete = (job: any) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      deleteJobMutation.mutate({
        jobId: job.id,
        category: job.category
      });
    }
  };

  const isJobExpired = (job: any) => {
    return job.deadline ? isPast(new Date(job.deadline)) : false;
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.position?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === "active") return matchesSearch && job.is_active;
    if (activeTab === "inactive") return matchesSearch && !job.is_active;
    if (activeTab === "jobs") return matchesSearch && job.category === 'jobs';
    if (activeTab === "internships") return matchesSearch && job.category === 'internship';
    return matchesSearch;
  });

  const getJobTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'full-time': return 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary';
      case 'part-time': return 'bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-secondary';
      case 'contract': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'internship': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'jobs': return 'bg-blue-500 text-white dark:bg-blue-600';
      case 'internship': return 'bg-orange-500 text-white dark:bg-orange-600';
      default: return 'bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground';
    }
  };

  // Function to call Groq API and update job description
  const handleGenerateDescription = async (job: any) => {
    setGeneratingDescId(job.id);
    try {
      // Example prompt, you can customize as needed
      const prompt = `Generate a detailed and attractive job description for the following job title and position: Title: ${job.title}, Position: ${job.position}`;
      const response = await axios.post(env.GROQ_API_URL || 'https://api.groq.com/v1/chat/completions', {
        model: 'llama3-70b-8192',
        messages: [
          { role: 'system', content: 'You are an expert HR assistant.' },
          { role: 'user', content: prompt }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      const aiDescription = response.data.choices[0].message.content;
      // Update job description in DB
      const tableName = job.category;
      await supabase.from(tableName).update({ description: aiDescription }).eq('id', job.id);
      queryClient.invalidateQueries({ queryKey: ['all-jobs'] });
      toast({ title: 'AI Description Generated', description: 'The job description was updated using AI.' });
    } catch (err: any) {
      toast({ title: 'Error', description: 'Failed to generate job description with AI.', variant: 'destructive' });
    } finally {
      setGeneratingDescId(null);
    }
  };

  if (isLoading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-gray-50">
          <RecruiterSidebar />
          <SidebarInset className="flex-1">
            <div className="p-6">
              <div className="text-center">Loading jobs...</div>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <RecruiterSidebar />
        
        <SidebarInset className="flex-1">
          <div className="p-6">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Jobs</h1>
                <p className="text-gray-600">View, edit, and manage all your job postings across all categories</p>
              </div>
              <Link to="/post-job">
                <Button className="bg-green-500 hover:bg-green-600">
                  <Plus className="mr-2 h-4 w-4" />
                  Post New Job
                </Button>
              </Link>
            </div>


            {/* Search and Filters */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search jobs by title or position..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="text-sm text-gray-500">
                    {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all">All ({jobs.length})</TabsTrigger>
                <TabsTrigger value="active">Active ({jobs.filter(j => j.is_active).length})</TabsTrigger>
                <TabsTrigger value="inactive">Inactive ({jobs.filter(j => !j.is_active).length})</TabsTrigger>
                <TabsTrigger value="jobs">Jobs ({jobs.filter(j => j.category === 'jobs').length})</TabsTrigger>
                <TabsTrigger value="internships">Internships ({jobs.filter(j => j.category === 'internship').length})</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {filteredJobs.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
                      <p className="text-gray-500 mb-4">
                        {searchTerm ? 'Try adjusting your search terms' : 'Start by posting your first job'}
                      </p>
                      <Link to="/post-job">
                        <Button className="bg-green-500 hover:bg-green-600">
                          <Plus className="mr-2 h-4 w-4" />
                          Post Your First Job
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-6">
                    {filteredJobs.map((job) => (
                      <Card key={`${job.category}-${job.id}`} className="bg-background shadow-lg hover:shadow-xl transition-shadow duration-300 border-0 dark:bg-background">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                               <div className="flex items-center gap-3 mb-2">
                                 <h3 className="text-xl font-semibold text-foreground">{job.title}</h3>
                                 <Badge variant={job.is_active ? "default" : "secondary"}>
                                   {job.is_active ? "Live" : "Draft"}
                                 </Badge>
                                 {isJobExpired(job) && (
                                   <Badge variant="destructive" className="flex items-center gap-1">
                                     <AlertCircle className="h-3 w-3" />
                                     Expired
                                   </Badge>
                                 )}
                                 <Badge className={getCategoryColor(job.category)}>
                                   {job.category === 'internship' ? 'Internship' : job.category.charAt(0).toUpperCase() + job.category.slice(1)}
                                 </Badge>
                                 <Badge className={getJobTypeColor(job.job_type)}>
                                   {job.job_type}
                                 </Badge>
                               </div>
                              
                              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                                {job.position && (
                                  <span className="flex items-center gap-1">
                                    <Users className="h-4 w-4" />
                                    {job.position}
                                  </span>
                                )}
                                {job.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    {job.location}
                                  </span>
                                )}
                                {(job.salary_min || job.salary_max) && (
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4" />
                                    {job.salary_min && job.salary_max 
                                      ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                                      : job.salary_min 
                                        ? `From $${job.salary_min.toLocaleString()}`
                                        : `Up to $${job.salary_max?.toLocaleString()}`
                                    }
                                  </span>
                                )}
                                {job.posted_date && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    Posted {format(new Date(job.posted_date), 'MMM dd, yyyy')}
                                  </span>
                                )}
                              </div>

                              {job.description && (
                                <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                                  {job.description.substring(0, 200)}...
                                </p>
                              )}

                              {job.skills_required && job.skills_required.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-4">
                                  {job.skills_required.slice(0, 5).map((skill) => (
                                    <Badge key={skill} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                  {job.skills_required.length > 5 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{job.skills_required.length - 5} more
                                    </Badge>
                                  )}
                                </div>
                              )}

                              {job.companies && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <strong>Company:</strong> {job.companies.name}
                                </div>
                              )}
                            </div>
                          </div>

                           <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                             <div className="flex gap-2">
                               <Button 
                                 size="sm" 
                                 variant="outline"
                                 onClick={() => handleView(job)}
                               >
                                 <Eye className="h-4 w-4 mr-1" />
                                 View
                               </Button>
                               <Button 
                                 size="sm" 
                                 variant="outline"
                                 onClick={() => handleEdit(job)}
                               >
                                 <Edit className="h-4 w-4 mr-1" />
                                 Edit
                               </Button>
                               <Button
                                 size="sm"
                                 variant="outline"
                                 onClick={() => handleGenerateDescription(job)}
                                 disabled={generatingDescId === job.id}
                                 title="Generate job description with AI"
                                 className="flex items-center gap-1"
                               >
                                 <img src={aiIcon} alt="AI" className="h-4 w-4 mr-1" />
                                 {generatingDescId === job.id ? 'Generating...' : 'AI Description'}
                               </Button>
                               <Button 
                                 size="sm" 
                                 variant="outline"
                                 onClick={() => handleDuplicate(job)}
                                 disabled={duplicateJobMutation.isPending}
                               >
                                 <Copy className="h-4 w-4 mr-1" />
                                 Duplicate
                               </Button>
                               <Button 
                                 size="sm" 
                                 variant="outline" 
                                 className="text-red-600 hover:text-red-700"
                                 onClick={() => handleDelete(job)}
                                 disabled={deleteJobMutation.isPending}
                               >
                                 <Trash2 className="h-4 w-4 mr-1" />
                                 Delete
                               </Button>
                             </div>
                             <div className="flex gap-2 items-center">
                               <Button
                                 size="sm"
                                 variant={job.is_active ? "destructive" : "default"}
                                 onClick={() => handleToggleStatus(job)}
                                 disabled={toggleJobStatusMutation.isPending}
                                 className="flex items-center gap-1"
                               >
                                 {job.is_active ? (
                                   <>
                                     <PowerOff className="h-4 w-4" />
                                     Unpost
                                   </>
                                 ) : (
                                   <>
                                     <Power className="h-4 w-4" />
                                     Post Live
                                   </>
                                 )}
                               </Button>
                               <Link to="/view-applicants">
                                 <Button size="sm" variant="outline">
                                   <Users className="h-4 w-4 mr-1" />
                                   Applicants
                                 </Button>
                               </Link>
                             </div>
                           </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default ManageJobs;

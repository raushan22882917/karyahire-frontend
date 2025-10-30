import React, { useState, useEffect } from 'react';

// Application Status Values:
// - pending: Application submitted, awaiting review
// - reviewed: Application has been reviewed by recruiter  
// - shortlisted: Candidate has been shortlisted for next round
// - accepted: Application has been accepted
// - rejected: Application has been rejected
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Eye, Clock, Users, Target, Filter, Search } from 'lucide-react';
import { useTestQuestions } from '@/hooks/useTestQuestions';
import TestQuestionForm from '@/components/TestQuestionForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { RecruiterSidebar } from '@/components/RecruiterSidebar';
import { Link } from 'react-router-dom';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAllJobs } from '@/hooks/useAllJobs';
import { useAllRecruiterApplications, RecruiterApplication } from '@/hooks/useAllRecruiterApplications';
import { useJobAssessmentSends, getAssessmentSendStatus } from '@/hooks/useAssessmentSends';
import { supabase } from '@/integrations/supabase/client';
import ConnectWithMember from '@/components/ConnectWithMember';

// Add tab UI
const TABS = [
  { key: 'users', label: 'Users' },
  { key: 'create', label: 'Create Question' },
  { key: 'results', label: 'Results' },
  { key: 'connect', label: 'Connect' },
];

const TestQuestions = () => {
  const { testQuestions, isLoading, createTest, updateTest, deleteTest, isCreating, isUpdating, isDeleting } = useTestQuestions();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTest, setEditingTest] = useState<any>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState('users');

  // Job dropdown and applicant state
  const { data: recruiterJobs = [], isLoading: isLoadingJobs } = useAllJobs();
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const { data: allApplications = [], isLoading: isLoadingApplicants } = useAllRecruiterApplications();

  // Fetch all types of jobs (jobs, internships, remote)
  const [allJobTypes, setAllJobTypes] = useState<any[]>([]);
  
  useEffect(() => {
    const fetchAllJobTypes = async () => {
      if (!recruiterJobs.length) return;
      
      try {
        // Get all job IDs from the recruiter
        const jobIds = recruiterJobs.map(j => j.id);
        
        // Fetch internships
        const { data: internships } = await supabase
          .from('internship')
          .select('id, title, company, location, position, recruiter_id, is_active, created_at')
          .eq('recruiter_id', recruiterJobs[0]?.recruiter_id)
          .eq('is_active', true);
        
        // Fetch remote jobs
        const { data: remoteJobs } = await supabase
          .from('remote')
          .select('id, title, company, location, position, recruiter_id, is_active, created_at')
          .eq('recruiter_id', recruiterJobs[0]?.recruiter_id)
          .eq('is_active', true);
        
        // Combine all job types
        const allJobs = [
          ...recruiterJobs.map(j => ({ ...j, job_type: 'Job' })),
          ...(internships || []).map(i => ({ ...i, job_type: 'Internship' })),
          ...(remoteJobs || []).map(r => ({ ...r, job_type: 'Remote' }))
        ];
        
        setAllJobTypes(allJobs);
      } catch (error) {
        console.error('Error fetching all job types:', error);
      }
    };
    
    fetchAllJobTypes();
  }, [recruiterJobs]);

  // Set the latest job as default when jobs are loaded
  useEffect(() => {
    if (allJobTypes.length > 0 && !selectedJobId) {
      // Sort jobs by created_at in descending order and pick the first one
      const latestJob = [...allJobTypes].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0];
      if (latestJob) {
        setSelectedJobId(latestJob.id);
      }
    }
  }, [allJobTypes, selectedJobId]);

  // Filter applicants by selected job and reviewed status
  const applicants = allApplications.filter(app => {
    // Filter by selected job (check if the application belongs to the selected job)
    if (selectedJobId) {
      // For job applications, check if job_id matches
      if (app.application_type === 'job' && app.job_id === selectedJobId) {
        return true;
      }
      // For internship applications, check if internship_id matches
      if (app.application_type === 'internship' && app.internship_id === selectedJobId) {
        return true;
      }
      // For remote applications, check if remote_id matches
      if (app.application_type === 'remote' && app.remote_id === selectedJobId) {
        return true;
      }
      return false;
    }
    return false;
  });
  
  // Get assessment sends for the selected job and test
  const assignmentForJob = testQuestions.find((t: any) => t.job_id === selectedJobId);
  const { data: assessmentSends = [], isLoading: isLoadingAssessmentSends, refetch: refetchAssessmentSends } = useJobAssessmentSends(
    selectedJobId || '', 
    assignmentForJob?.id || ''
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [nameColumnFilter, setNameColumnFilter] = useState('');
  const [emailColumnFilter, setEmailColumnFilter] = useState('');
  const [matchColumnFilter, setMatchColumnFilter] = useState('');
  const [assessmentStatusFilter, setAssessmentStatusFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all'); // Add status filter
  const [applicationTypeFilter, setApplicationTypeFilter] = useState<'all' | 'job' | 'internship' | 'remote'>('all');
  const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  // Filter applicants based on selected status
  // Status values: pending, reviewed, shortlisted, accepted, rejected
  const filteredByStatus = applicants.filter((app: any) => {
    if (statusFilter === 'all') return true;
    return app.status === statusFilter;
  });

  // Filtered applicants for table
  const filteredApplicants = filteredByStatus.filter(app => {
    const applicantName = app.profiles?.full_name || 'Anonymous Applicant';
    const applicantEmail = app.profiles?.email || '';
    const matchPercentage = typeof app.skill_match_percentage === 'number' ? app.skill_match_percentage : null;
    const assessmentStatus = getAssessmentSendStatus(assessmentSends, app.id);
    const applicationType = app.application_type;
    
    // Name column filter
    const matchesNameColumn = applicantName.toLowerCase().includes(nameColumnFilter.toLowerCase());
    // Email column filter
    const matchesEmailColumn = applicantEmail.toLowerCase().includes(emailColumnFilter.toLowerCase());
    // Match % column filter (min value)
    const matchesMatchColumn = matchColumnFilter === '' || (typeof matchPercentage === 'number' && matchPercentage >= Number(matchColumnFilter));
    // Assessment status filter
    const matchesAssessmentStatus = assessmentStatusFilter === 'all' || assessmentStatus === assessmentStatusFilter;
    // Application type filter
    const matchesApplicationType = applicationTypeFilter === 'all' || applicationType === applicationTypeFilter;
    // Search
    const matchesSearch =
      applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicantEmail.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesNameColumn && matchesEmailColumn && matchesMatchColumn && matchesAssessmentStatus && matchesApplicationType && matchesSearch;
  });


  // Checkbox handlers
  const handleApplicantCheck = (applicantId: string) => {
    setSelectedApplicants(prev =>
      prev.includes(applicantId)
        ? prev.filter(id => id !== applicantId)
        : [...prev, applicantId]
    );
  };
  const handleCheckAll = (checked: boolean) => {
    if (checked) {
      setSelectedApplicants(filteredApplicants.map((app: any) => app.id));
    } else {
      setSelectedApplicants([]);
    }
  };
  const allChecked = filteredApplicants.length > 0 && selectedApplicants.length === filteredApplicants.length;
  const someChecked = selectedApplicants.length > 0 && !allChecked;

  // Send assignment handler
  const handleSendAssignment = async () => {
    setIsSending(true);
    setSendError(null);
    setSendSuccess(null);
    if (!assignmentForJob) {
      setSendError('No assignment found for this job.');
      setIsSending(false);
      return;
    }
    try {
      const inserts = selectedApplicants.map(user_id => ({
        test_id: assignmentForJob.id,
        user_id,
        job_id: selectedJobId, // <-- add this line
        send_status: 'sent',
      }));
      // Insert, ignoring duplicates (unique constraint)
      // SQL Example: insert into assessment_sends (test_id, user_id, send_status) values ('test-uuid', 'user-uuid', 'sent');
      // If you want job_id, add it to the table and values.
      const { error } = await supabase
        .from('assessment_sends')
        .upsert(inserts, { onConflict: 'test_id,user_id,job_id' });
      if (error) throw error;
      setSendSuccess('Assignment sent successfully!');
      setSelectedApplicants([]);
      // Refresh assessment sends data
      refetchAssessmentSends();
    } catch (err: any) {
      setSendError(err.message || 'Failed to send assignment.');
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateTest = (data: any) => {
    createTest(data);
    setShowCreateForm(false);
  };

  const handleUpdateTest = (data: any) => {
    updateTest({ ...data, id: editingTest.id });
    setEditingTest(null);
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

  // Remove getTestTypeColor and getStatusColor, and update getStatusText only
  const getStatusText = (isActive: boolean, startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (!isActive) return 'Inactive';
    if (now < start) return 'Scheduled';
    if (now > end) return 'Expired';
    return 'Active';
  };

  // Helper function to get status count for applications
  const getStatusCount = (status: string) => {
    return filteredApplicants.filter(app => app.status === status).length;
  };

  if (isLoading || isLoadingJobs) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          <RecruiterSidebar />
          <SidebarInset className="flex-1">
            <div className="p-6 max-w-7xl mx-auto">
              <div className="flex justify-center items-center h-96">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/20">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary/30 border-t-primary"></div>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Loading Assessment Management</h3>
                  <p className="text-muted-foreground">Please wait while we load your data...</p>
                </div>
              </div>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <RecruiterSidebar />
        <SidebarInset className="flex-1">
          <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 rounded-2xl"></div>
              <div className="relative p-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                      Assessment Management
                    </h1>
                    <p className="text-muted-foreground text-lg mt-1">Manage and send assessment tests to reviewed applicants</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Live Assessments</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Real-time Tracking</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Automated Scoring</span>
                  </div>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
              <div className="flex justify-center">
                <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-gradient-to-r from-muted/30 to-muted/50 p-1.5 rounded-xl border border-border/50 shadow-sm">
                  {TABS.map(tab => (
                    <TabsTrigger 
                      key={tab.key} 
                      value={tab.key}
                      className="data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:border data-[state=active]:border-border/50 transition-all duration-200 font-medium rounded-lg"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent value="users" className="space-y-6">
                {/* Job Selection Card */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm">
                  <CardContent className="p-8">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                          <Users className="h-7 w-7 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-bold text-foreground mb-2">Reviewed Applicants</h2>
                          <p className="text-muted-foreground text-lg">
                            Select a position to view and manage reviewed applicants
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-2 font-medium">Total Reviewed</div>
                        <div className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                          {filteredApplicants.length}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">candidates ready</div>
                      </div>
                    </div>

                    {/* Job Selection */}
                    <div className="space-y-6">
                      <div>
                        <label className="block text-lg font-semibold text-foreground mb-4">
                          Select Position
                        </label>
                        <Select value={selectedJobId} onValueChange={setSelectedJobId}>
                          <SelectTrigger className="w-full h-14 bg-background/80 border-2 border-border/50 hover:border-primary/50 focus:border-primary transition-all duration-200 rounded-xl shadow-sm">
                            <SelectValue placeholder="Choose a position to manage..." />
                          </SelectTrigger>
                          <SelectContent className="w-[600px] max-h-[400px] overflow-y-auto border border-border/50 shadow-xl rounded-xl">
                            {allJobTypes.filter((j: any) => j.is_active).map((job: any) => {
                               const applicantCount = applicants.filter(app => {
                                 if (app.application_type === 'job' && app.job_id === job.id) return true;
                                 if (app.application_type === 'internship' && app.internship_id === job.id) return true;
                                 if (app.application_type === 'remote' && app.remote_id === job.id) return true;
                                 return false;
                               }).length;
                               
                               return (
                                 <SelectItem key={job.id} value={job.id} className="p-0">
                                   <div className="w-full p-5 hover:bg-muted/50 transition-all duration-200 cursor-pointer rounded-lg border border-transparent hover:border-border/50">
                                     <div className="flex items-center justify-between gap-4">
                                       <div className="flex-1 min-w-0">
                                         <div className="flex items-center gap-3 mb-2">
                                           <h4 className="font-semibold text-foreground text-base truncate">{job.title}</h4>
                                           <Badge variant="outline" className="text-xs">
                                             {job.job_type}
                                           </Badge>
                                         </div>
                                         <p className="text-sm text-muted-foreground truncate">{job.company} • {job.location}</p>
                                       </div>
                                       <div className="text-right">
                                         <div className="text-lg font-bold text-primary">{applicantCount}</div>
                                         <div className="text-xs text-muted-foreground">applicants</div>
                                       </div>
                                     </div>
                                   </div>
                                 </SelectItem>
                               );
                             })}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Applicants Management */}
                {selectedJobId && (
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm">
                    <CardContent className="p-8">
                      {/* Search and Actions */}
                      <div className="flex items-center justify-between mb-8">
                        <div className="relative w-96">
                          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Search applicants by name or email..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-12 h-12 bg-background/80 border-2 border-border/50 hover:border-primary/50 focus:border-primary transition-all duration-200 rounded-xl shadow-sm"
                          />
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {selectedApplicants.length > 0 && (
                            <div className="flex items-center gap-3 px-4 py-2 bg-primary/10 border border-primary/20 rounded-xl">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <span className="text-sm font-medium text-primary">
                                {selectedApplicants.length} selected
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Assessment Status */}
                      {assignmentForJob ? (
                        <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200/50 rounded-2xl shadow-sm">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                              <Target className="h-6 w-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold text-green-900 mb-1">Assessment Ready</h4>
                              <p className="text-sm text-green-700 font-medium">{assignmentForJob.title}</p>
                              <p className="text-xs text-green-600 mt-1">Ready to send to selected candidates</p>
                            </div>
                            <Button
                              onClick={handleSendAssignment}
                              disabled={isSending || selectedApplicants.length === 0}
                              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl shadow-lg font-medium transition-all duration-200"
                            >
                              {isSending ? (
                                <div className="flex items-center gap-2">
                                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                  Sending...
                                </div>
                              ) : (
                                'Send Assessment'
                              )}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mb-8 p-6 bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200/50 rounded-2xl shadow-sm">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                              <Target className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold text-yellow-900 mb-1">No Assessment Found</h4>
                              <p className="text-sm text-yellow-700 font-medium">Create an assessment for this job to start sending tests</p>
                              <p className="text-xs text-yellow-600 mt-1">Navigate to the Create Question tab to get started</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Messages */}
                      {sendError && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200/50 rounded-xl text-red-700 text-sm font-medium shadow-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            {sendError}
                          </div>
                        </div>
                      )}
                      {sendSuccess && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200/50 rounded-xl text-green-700 text-sm font-medium shadow-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            {sendSuccess}
                          </div>
                        </div>
                      )}

                      {/* Applicants Table */}
                      <div className="border border-border/50 rounded-2xl overflow-hidden shadow-sm bg-background/50">
                        <table className="w-full">
                          <thead className="bg-gradient-to-r from-muted/30 to-muted/50">
                            <tr>
                              <th className="px-6 py-4 text-left">
                                <input
                                  type="checkbox"
                                  checked={allChecked}
                                  ref={el => { if (el) el.indeterminate = someChecked; }}
                                  onChange={e => handleCheckAll(e.target.checked)}
                                  className="rounded border-border/50 w-4 h-4 text-primary focus:ring-primary/20"
                                />
                              </th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Type</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Name</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Email</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Match %</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Applied</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/30">
                            {isLoadingApplicants ? (
                              <tr>
                                <td colSpan={7} className="px-6 py-12 text-center">
                                  <div className="flex items-center justify-center gap-3 text-muted-foreground">
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary/30 border-t-primary"></div>
                                    <span className="font-medium">Loading applicants...</span>
                                  </div>
                                </td>
                              </tr>
                            ) : filteredApplicants.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                                  <div className="text-center">
                                    <div className="w-16 h-16 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                      <Users className="h-8 w-8 text-muted-foreground/50" />
                                    </div>
                                    <p className="font-semibold text-lg mb-2">No reviewed applicants found</p>
                                    <p className="text-sm">Select a different position or wait for applications to be reviewed</p>
                                  </div>
                                </td>
                              </tr>
                            ) : filteredApplicants.map((app: any) => (
                              <tr key={app.id} className="hover:bg-muted/20 transition-all duration-200 group">
                                <td className="px-6 py-4">
                                  <input
                                    type="checkbox"
                                    checked={selectedApplicants.includes(app.id)}
                                    onChange={() => handleApplicantCheck(app.id)}
                                    disabled={getAssessmentSendStatus(assessmentSends, app.id) === 'sent'}
                                    className={`rounded border-border/50 w-4 h-4 text-primary focus:ring-primary/20 transition-all ${
                                      getAssessmentSendStatus(assessmentSends, app.id) === 'sent' 
                                        ? 'opacity-50 cursor-not-allowed' 
                                        : 'group-hover:border-primary/50'
                                    }`}
                                  />
                                </td>
                                <td className="px-6 py-4">
                                  {(() => {
                                    let typeText = 'Unknown';
                                    let badgeClass = 'bg-muted text-muted-foreground';
                                    
                                    if (app.application_type === 'job') {
                                      typeText = 'Job';
                                      badgeClass = 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200';
                                    } else if (app.application_type === 'internship') {
                                      typeText = 'Internship';
                                      badgeClass = 'bg-gradient-to-r from-orange-100 to-amber-100 text-orange-800 border-orange-200';
                                    } else if (app.application_type === 'remote') {
                                      typeText = 'Remote';
                                      badgeClass = 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-200';
                                    }
                                    
                                    return <Badge variant="outline" className={`${badgeClass} font-medium`}>{typeText}</Badge>;
                                  })()}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                    {app.profiles?.full_name || 'Anonymous'}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-muted-foreground font-medium">{app.profiles?.email || ''}</td>
                                <td className="px-6 py-4">
                                  {typeof app.skill_match_percentage === 'number' ? (
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-primary text-lg">{app.skill_match_percentage}%</span>
                                      <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                                        <div 
                                          className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-300"
                                          style={{ width: `${app.skill_match_percentage}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-muted-foreground text-sm font-medium">
                                  {app.applied_at ? formatDate(app.applied_at) : '-'}
                                </td>
                                <td className="px-6 py-4">
                                  {(() => {
                                    const status = getAssessmentSendStatus(assessmentSends, app.id);
                                    let badgeClass = 'bg-muted text-muted-foreground';
                                    let statusText = 'Not Sent';
                                    
                                    if (status === 'sent') {
                                      badgeClass = 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200';
                                      statusText = 'Sent';
                                    } else if (status === 'pending') {
                                      badgeClass = 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200';
                                      statusText = 'Pending';
                                    }
                                    
                                    return (
                                      <Badge variant="outline" className={`${badgeClass} font-medium`}>
                                        {statusText}
                                      </Badge>
                                    );
                                  })()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="create" className="space-y-8">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-foreground mb-2">Assignment Questions</h2>
                      <p className="text-muted-foreground text-lg">Create and manage assignments for candidate assessment</p>
                    </div>
                  </div>
                  <Link to="/create-test">
                    <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white px-6 py-3 rounded-xl shadow-lg font-medium transition-all duration-200">
                      <Plus className="h-5 w-5 mr-2" />
                      Create Assignment
                    </Button>
                  </Link>
                </div>

                {testQuestions.length === 0 ? (
                  <Card className="text-center py-20 border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm">
                    <CardContent>
                      <div className="mx-auto w-24 h-24 bg-gradient-to-br from-muted/50 to-muted/30 rounded-3xl flex items-center justify-center mb-8 border border-border/30">
                        <Target className="h-12 w-12 text-muted-foreground/60" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4 text-foreground">No assignments created yet</h3>
                      <p className="text-muted-foreground mb-8 max-w-md mx-auto text-lg leading-relaxed">
                        Get started by creating your first assignment for candidates to assess their skills and capabilities.
                      </p>
                      <Link to="/create-test">
                        <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white px-8 py-4 rounded-xl shadow-lg font-medium transition-all duration-200">
                          <Plus className="h-5 w-5 mr-2" />
                          Create Your First Assignment
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-8">
                    {testQuestions.map((test: any) => (
                      <Card key={test.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm group">
                        <CardHeader className="pb-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-4 mb-4">
                                <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors">{test.title}</CardTitle>
                                <Badge variant="secondary" className="bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/20 font-medium px-3 py-1">
                                  {test.test_type.toUpperCase()}
                                </Badge>
                                {(() => {
                                  const status = getStatusText(test.is_active, test.start_date, test.end_date);
                                  let badgeClass = 'bg-muted text-muted-foreground';
                                  if (status === 'Active') badgeClass = 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200';
                                  else if (status === 'Scheduled') badgeClass = 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200';
                                  else if (status === 'Expired') badgeClass = 'bg-gradient-to-r from-red-100 to-rose-100 text-red-800 border-red-200';
                                  return <Badge variant="outline" className={`${badgeClass} font-medium px-3 py-1`}>{status}</Badge>;
                                })()}
                              </div>
                              {test.description && (
                                <p className="text-muted-foreground text-lg leading-relaxed">{test.description}</p>
                              )}
                            </div>
                            <div className="flex gap-3">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-primary/10 hover:border-primary/50 transition-all duration-200">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-3xl">
                                  <DialogHeader>
                                    <DialogTitle className="text-2xl font-bold">Assignment Preview: {test.title}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-6 text-sm">
                                      <div className="p-4 bg-muted/50 rounded-xl">
                                        <span className="font-semibold text-foreground">Duration:</span> 
                                        <span className="ml-2 text-muted-foreground">{test.duration_minutes} minutes</span>
                                      </div>
                                      <div className="p-4 bg-muted/50 rounded-xl">
                                        <span className="font-semibold text-foreground">Max Attempts:</span> 
                                        <span className="ml-2 text-muted-foreground">{test.max_attempts}</span>
                                      </div>
                                      <div className="p-4 bg-muted/50 rounded-xl">
                                        <span className="font-semibold text-foreground">Passing Score:</span> 
                                        <span className="ml-2 text-muted-foreground">{test.passing_score}%</span>
                                      </div>
                                      <div className="p-4 bg-muted/50 rounded-xl">
                                        <span className="font-semibold text-foreground">Questions:</span> 
                                        <span className="ml-2 text-muted-foreground">{test.questions.length}</span>
                                      </div>
                                    </div>
                                    <div>
                                      <h4 className="font-semibold mb-4 text-lg">Questions Preview:</h4>
                                      <div className="space-y-3 max-h-80 overflow-y-auto">
                                        {test.questions.slice(0, 3).map((q: any, idx: number) => (
                                          <div key={idx} className="p-4 bg-gradient-to-r from-muted/30 to-muted/50 rounded-xl border border-border/30">
                                            <p className="font-semibold text-foreground mb-2">Q{idx + 1}: {q.question}</p>
                                            {q.options && (
                                              <div className="mt-3 text-sm text-muted-foreground space-y-1">
                                                {q.options.map((option: string, optIdx: number) => (
                                                  <div key={optIdx} className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                                                    {option}
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                        {test.questions.length > 3 && (
                                          <div className="text-center py-4">
                                            <p className="text-sm text-muted-foreground font-medium">
                                              ... and {test.questions.length - 3} more questions
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                              <Dialog open={editingTest?.id === test.id} onOpenChange={(open) => !open && setEditingTest(null)}>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-primary/10 hover:border-primary/50 transition-all duration-200" onClick={() => setEditingTest(test)}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle className="text-2xl font-bold">Edit Assignment: {test.title}</DialogTitle>
                                  </DialogHeader>
                                  <TestQuestionForm 
                                    onSubmit={handleUpdateTest}
                                    initialData={editingTest}
                                    isLoading={isUpdating}
                                  />
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all duration-200">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-xl font-bold">Delete Assignment</AlertDialogTitle>
                                    <AlertDialogDescription className="text-base">
                                      Are you sure you want to delete "{test.title}"? This action cannot be undone and will remove all associated data.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteTest(test.id)}
                                      className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-muted/50 to-muted/30 rounded-2xl flex items-center justify-center border border-border/30">
                                <Clock className="h-6 w-6 text-muted-foreground" />
                              </div>
                              <div>
                                <div className="font-bold text-lg text-foreground">{test.duration_minutes} min</div>
                                <div className="text-muted-foreground font-medium">Duration</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-muted/50 to-muted/30 rounded-2xl flex items-center justify-center border border-border/30">
                                <Users className="h-6 w-6 text-muted-foreground" />
                              </div>
                              <div>
                                <div className="font-bold text-lg text-foreground">{test.questions.length}</div>
                                <div className="text-muted-foreground font-medium">Questions</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-muted/50 to-muted/30 rounded-2xl flex items-center justify-center border border-border/30">
                                <Target className="h-6 w-6 text-muted-foreground" />
                              </div>
                              <div>
                                <div className="font-bold text-lg text-foreground">{test.passing_score}%</div>
                                <div className="text-muted-foreground font-medium">Pass Score</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                                <div className="w-4 h-4 bg-primary rounded-full"></div>
                              </div>
                              <div>
                                <div className="font-bold text-lg text-foreground">{test.max_attempts}</div>
                                <div className="text-muted-foreground font-medium">Max Attempts</div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-8 pt-6 border-t border-border/30">
                            <div className="flex justify-between text-sm text-muted-foreground font-medium">
                              <span>Start: {formatDate(test.start_date)}</span>
                              <span>End: {formatDate(test.end_date)}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="results">
                <Card className="mb-8 border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm">
                  <CardContent className="p-12 text-center">
                    <div className="mx-auto w-20 h-20 bg-gradient-to-br from-muted/50 to-muted/30 rounded-3xl flex items-center justify-center mb-6 border border-border/30">
                      <Target className="h-10 w-10 text-muted-foreground/60" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-3">Results Coming Soon</h3>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto">
                      We're working on bringing you detailed assessment results and analytics. Stay tuned!
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="connect" className="space-y-8">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-foreground mb-2">Connect with Team</h2>
                      <p className="text-muted-foreground text-lg">Get in touch with our organization members for support and assistance</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-8">
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm">
                    <CardContent className="p-8">
                      <div className="text-center space-y-6">
                        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl flex items-center justify-center border border-primary/20">
                          <Users className="h-12 w-12 text-primary" />
                        </div>
                        
                        <div>
                          <h3 className="text-2xl font-bold text-foreground mb-4">Need Help or Have Questions?</h3>
                          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
                            Our team is here to help you with any questions, concerns, or assistance you might need. 
                            Whether it's about assessments, technical support, or general inquiries, we're just a click away.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                          <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 rounded-2xl">
                            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                              <Users className="h-6 w-6 text-blue-600" />
                            </div>
                            <h4 className="font-semibold text-blue-900 mb-2">General Support</h4>
                            <p className="text-sm text-blue-700">Questions about platform features, account issues, or general guidance</p>
                          </div>
                          
                          <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200/50 rounded-2xl">
                            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                              <Target className="h-6 w-6 text-green-600" />
                            </div>
                            <h4 className="font-semibold text-green-900 mb-2">Assessment Help</h4>
                            <p className="text-sm text-green-700">Technical issues with assessments, questions about test formats, or scoring</p>
                          </div>
                          
                          <div className="p-6 bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200/50 rounded-2xl">
                            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                              <Users className="h-6 w-6 text-purple-600" />
                            </div>
                            <h4 className="font-semibold text-purple-900 mb-2">Team Collaboration</h4>
                            <p className="text-sm text-purple-700">Connect with specific team members for collaboration or specialized support</p>
                          </div>
                        </div>

                        <div className="pt-6">
                          <ConnectWithMember />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default TestQuestions;


import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { RecruiterLayout } from "@/components/recruiter/RecruiterLayout";
import { RecruiterPageHeader } from "@/components/recruiter/RecruiterPageHeader";
import { RecruiterStatsCard } from "@/components/recruiter/RecruiterStatsCard";
import { RecruiterActionButton } from "@/components/recruiter/RecruiterActionButton";
import { RecruiterCard } from "@/components/recruiter/RecruiterCard";
import { RecruiterStatusBadge } from "@/components/recruiter/RecruiterStatusBadge";
import { useAllRecruiterApplications, RecruiterApplication } from "@/hooks/useAllRecruiterApplications";
import { useUpdateApplicationStatus, useBulkUpdateApplicationStatus } from "@/hooks/useUpdateApplicationStatus";
import { useAllJobs } from "@/hooks/useAllJobs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  Search, 
  Filter,
  Eye,
  MessageSquare,
  Calendar,
  Check,
  X,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building,
  Clock,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  Globe,
  RefreshCw,
  User,
  FileText,
  Percent,
  MoreHorizontal,
  Edit,
  Trash2,
  Download,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useEffect } from "react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

const ViewApplicants = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const { data: allApplications = [], isLoading, error, refetch } = useAllRecruiterApplications();
  const { data: recruiterJobs = [], isLoading: isLoadingJobs } = useAllJobs();
  const queryClient = useQueryClient();
  
  // Move all hooks to the top, before any conditional logic
  const updateStatusMutation = useUpdateApplicationStatus();
  const bulkUpdateStatusMutation = useBulkUpdateApplicationStatus();
  
  // Manual refresh function
  const handleManualRefresh = async () => {
    console.log('Manual refresh triggered');
    await refetch();
    // Also invalidate and refetch the query cache
    queryClient.invalidateQueries({ queryKey: ['recruiter-applications'] });
    queryClient.refetchQueries({ queryKey: ['recruiter-applications'] });
    toast.success('Data refreshed!');
  };
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [selectedApplicant, setSelectedApplicant] = useState<RecruiterApplication | null>(null);
  const [resumeAnalyses, setResumeAnalyses] = useState<Record<string, any[]>>({});
  const [selectedJobId, setSelectedJobId] = useState<string>('all');
  const [nameColumnFilter, setNameColumnFilter] = useState("");
  const [emailColumnFilter, setEmailColumnFilter] = useState("");
  const [matchColumnFilter, setMatchColumnFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState("");
  const [activeStatusEditRowId, setActiveStatusEditRowId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string>("");
  const [bulkStatus, setBulkStatus] = useState<string>("");
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [applicationTypeFilter, setApplicationTypeFilter] = useState<'all' | 'job' | 'internship' | 'remote'>('all');
  const [editingApplication, setEditingApplication] = useState<RecruiterApplication | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [editFeedback, setEditFeedback] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [sortBy, setSortBy] = useState<'applied_at' | 'skill_match_percentage' | 'status'>('applied_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Get all active jobs, internships, and remote jobs for the recruiter
  const activeJobIds = recruiterJobs.filter(j => j.is_active).map(j => j.id);

  // Extract unique positions from all applications
  const uniquePositions = React.useMemo(() => {
    const positions = allApplications
      .map(app => app.job_data?.title)
      .filter((title): title is string => Boolean(title && title.trim()))
      .map(title => title.trim());
    
    // Remove duplicates and sort
    return Array.from(new Set(positions)).sort();
  }, [allApplications]);

  // Fetch resume analyses for all applicants
  useEffect(() => {
    const fetchAnalyses = async () => {
      if (!allApplications || allApplications.length === 0) return;
      
      const userIds = allApplications.map((a: RecruiterApplication) => a.user_id).filter(Boolean);
      if (userIds.length === 0) return;
      
      console.log("Fetching resume analyses for user IDs:", userIds);
      
      try {
        const { data, error } = await supabase
          .from('resume_analyses')
          .select('*')
          .in('user_id', userIds);
          
        if (error) {
          console.error("Error fetching resume analyses:", error);
          return;
        }
        
        if (data) {
          // Group by user_id
          const grouped: Record<string, any[]> = {};
          data.forEach((item: any) => {
            if (!grouped[item.user_id]) grouped[item.user_id] = [];
            grouped[item.user_id].push(item);
          });
          setResumeAnalyses(grouped);
          console.log("Resume analyses grouped for", Object.keys(grouped).length, "users");
        }
      } catch (error) {
        console.error("Error in resume analyses fetch:", error);
      }
    };
    
    fetchAnalyses();
  }, [allApplications]);

  // Debug logging for allApplications changes
  useEffect(() => {
    console.log('allApplications updated:', allApplications.length, 'applications');
    console.log('Status breakdown:', {
      pending: allApplications.filter(app => app.status === 'pending').length,
      reviewed: allApplications.filter(app => app.status === 'reviewed').length,
      shortlisted: allApplications.filter(app => app.status === 'shortlisted').length,
      accepted: allApplications.filter(app => app.status === 'accepted').length,
      rejected: allApplications.filter(app => app.status === 'rejected').length,
    });
    console.log('Type breakdown:', {
      job: allApplications.filter(app => app.application_type === 'job').length,
      internship: allApplications.filter(app => app.application_type === 'internship').length,
      remote: allApplications.filter(app => app.application_type === 'remote').length,
    });
  }, [allApplications]);

  // Show loading state while jobs are being fetched
  if (isLoadingJobs) {
    return (
      <RecruiterLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Briefcase className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Loading Jobs</h3>
              <p className="text-muted-foreground">Fetching your job postings...</p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  // Check if there are any active jobs
  if (recruiterJobs.length > 0 && activeJobIds.length === 0) {
    return (
      <RecruiterLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="mx-auto w-20 h-20  rounded-full flex items-center justify-center">
              <Briefcase className="h-10 w-10 text-yellow-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">No Active Jobs</h3>
              <p className="text-muted-foreground">
                You don't have any active job postings at the moment. 
                Create a new job posting to start receiving applications.
              </p>
              <Button 
                onClick={() => window.location.href = '/post-job'} 
                className="mt-4"
              >
                Post a Job
              </Button>
            </div>
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  // Filter applications by selected job and application type
  const filteredApplications = allApplications.filter(app => {
    const applicantName = app.profiles?.full_name || 'Anonymous Applicant';
    const applicantEmail = app.profiles?.email || '';
    const matchPercentage = app.skill_match_percentage;
    const status = app.status;
    const applicationType = app.application_type;
    const positionTitle = app.job_data?.title || '';

    // Name column filter
    const matchesNameColumn = applicantName.toLowerCase().includes(nameColumnFilter.toLowerCase());
    // Email column filter
    const matchesEmailColumn = applicantEmail.toLowerCase().includes(emailColumnFilter.toLowerCase());
    // Match % column filter (min value)
    const matchesMatchColumn = matchColumnFilter === "" || (typeof matchPercentage === 'number' && matchPercentage >= Number(matchColumnFilter));
    // Application type filter
    const matchesApplicationType = applicationTypeFilter === 'all' || applicationType === applicationTypeFilter;
    // Position filter
    const matchesPosition = positionFilter === "" || positionTitle.toLowerCase().includes(positionFilter.toLowerCase());

    const matchesSearch =
      applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.job_data?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.job_data?.company?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesNameColumn && matchesEmailColumn && matchesMatchColumn && matchesApplicationType && matchesPosition && matchesSearch;
  });

  // Sort filtered applications
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortBy) {
      case 'applied_at':
        aValue = new Date(a.applied_at).getTime();
        bValue = new Date(b.applied_at).getTime();
        break;
      case 'skill_match_percentage':
        aValue = a.skill_match_percentage || 0;
        bValue = b.skill_match_percentage || 0;
        break;
      case 'status':
        aValue = a.status || 'pending';
        bValue = b.status || 'pending';
        break;
      default:
        return 0;
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedApplications.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedApplications = sortedApplications.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, applicationTypeFilter, nameColumnFilter, emailColumnFilter, matchColumnFilter, positionFilter, sortBy, sortOrder]);

  // Checkbox logic for current page
  const isAllSelected = paginatedApplications.length > 0 && paginatedApplications.every(app => selectedRows.includes(app.id));
  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedApplications.map(app => app.id));
    }
  };
  
  const handleSelectRow = (id: string, currentStatus: string) => {
    setSelectedRows(prev => {
      if (prev.includes(id)) {
        setActiveStatusEditRowId(null);
        return prev.filter(i => i !== id);
      } else {
        setActiveStatusEditRowId(id);
        setPendingStatus(currentStatus || "pending");
        return [...prev, id];
      }
    });
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      case 'shortlisted': return 'bg-purple-100 text-purple-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusCount = (status: string) => {
    const count = allApplications.filter(app => app.status === status).length;
    console.log(`Status count for ${status}:`, count, 'Total apps:', allApplications.length);
    return count;
  };

  const getApplicationTypeCount = (type: 'job' | 'internship' | 'remote') => {
    const count = allApplications.filter(app => app.application_type === type).length;
    console.log(`Application type count for ${type}:`, count, 'Total apps:', allApplications.length);
    return count;
  };

  // Get application type icon
  const getApplicationTypeIcon = (type: 'job' | 'internship' | 'remote') => {
    switch (type) {
      case 'internship':
        return <GraduationCap className="h-4 w-4 text-orange-600" />;
      case 'remote':
        return <Globe className="h-4 w-4 text-blue-600" />;
      default:
        return <Briefcase className="h-4 w-4 text-green-600" />;
    }
  };

  // Get application type badge variant
  const getApplicationTypeBadgeVariant = (type: 'job' | 'internship' | 'remote') => {
    switch (type) {
      case 'internship':
        return 'secondary';
      case 'remote':
        return 'outline';
      default:
        return 'default';
    }
  };

  // Bulk status update handler
  const handleBulkStatusUpdate = async () => {
    if (!bulkStatus || selectedRows.length === 0) return;
    setIsBulkUpdating(true);
    
    try {
      const selectedApplications = sortedApplications.filter(app => selectedRows.includes(app.id));
      const applicationTypes = selectedApplications.map(app => app.application_type);
      
      console.log('Bulk updating status:', { count: selectedRows.length, newStatus: bulkStatus });
      
      await bulkUpdateStatusMutation.mutateAsync({
        applicationIds: selectedRows,
        newStatus: bulkStatus,
        applicationTypes
      });
      
      console.log('Bulk update successful, triggering refresh...');
      
      setSelectedRows([]);
      setBulkStatus("");
      
      // Force a refresh of the data to update stats
      await refetch();
      
    } catch (e) {
      console.error('Bulk update error:', e);
      toast.error('Failed to update some statuses');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  // Enhanced status update handler with better logging
  const handleStatusUpdate = async (applicationId: string, newStatus: string, applicationType: 'job' | 'internship' | 'remote') => {
    console.log('Updating status:', { applicationId, newStatus, applicationType });
    
    try {
      await updateStatusMutation.mutateAsync({
        applicationId,
        newStatus,
        applicationType
      });
      
      console.log('Status update successful, triggering refresh...');
      // Force a refresh of the data
      await refetch();
      
    } catch (error) {
      console.error('Status update failed:', error);
      toast.error('Failed to update status');
    }
  };

  // Handle updating notes and feedback
  const handleUpdateNotesAndFeedback = async () => {
    if (!editingApplication) return;
    
    setIsEditing(true);
    
    try {
      let tableName: string;
      
      switch (editingApplication.application_type) {
        case 'internship':
          tableName = 'internship_applications';
          break;
        case 'remote':
          tableName = 'remote_applications';
          break;
        default:
          // Jobs table doesn't have notes/feedback fields
          toast.error('Notes and feedback are not available for job applications');
          setIsEditing(false);
          return;
      }

      const { error } = await supabase
        .from(tableName)
        .update({ 
          notes: editNotes || null,
          recruiter_feedback: editFeedback || null
        })
        .eq('id', editingApplication.id);

      if (error) throw error;
      
      toast.success('Notes and feedback updated successfully!');
      setEditingApplication(null);
      setEditNotes("");
      setEditFeedback("");
      
      // Refresh the data
      await refetch();
      
    } catch (error) {
      console.error('Error updating notes and feedback:', error);
      toast.error('Failed to update notes and feedback');
    } finally {
      setIsEditing(false);
    }
  };

  // Open edit dialog
  const openEditDialog = (application: RecruiterApplication) => {
    setEditingApplication(application);
    setEditNotes(application.notes || "");
    setEditFeedback(application.recruiter_feedback || "");
  };

  if (isLoading) {
    return (
      <RecruiterLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Eye className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Loading Applications</h3>
              <p className="text-muted-foreground">Fetching applicant data from your job posts...</p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  if (error) {
    return (
      <RecruiterLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Error Loading Applications</h3>
              <p className="text-muted-foreground">
                {error instanceof Error ? error.message : 'Failed to load applicant data'}
              </p>
              <Button 
                onClick={() => window.location.reload()} 
                className="mt-4"
              >
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  return (
    <RecruiterLayout>
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          {/* Simple Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">View Applicants</h1>
                <p className="text-muted-foreground">
                  Review applications across all your job postings, internships, and remote positions
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Button 
                  onClick={handleManualRefresh} 
                  variant="outline" 
                  size="sm"
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground mb-1">Total Applicants</div>
                  <div key={`total-applicants-${allApplications.length}`} className="text-3xl font-bold text-primary">{allApplications.length}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Card with all content */}
          <div className="bg-card rounded-lg border p-6">
            {/* Status Summary */}
            <div key={`status-stats-${allApplications.length}`} className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="text-2xl font-bold text-primary">{getStatusCount('pending')}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="text-2xl font-bold text-primary">{getStatusCount('reviewed')}</div>
                <div className="text-sm text-muted-foreground">Reviewed</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="text-2xl font-bold text-primary">{getStatusCount('shortlisted')}</div>
                <div className="text-sm text-muted-foreground">Shortlisted</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="text-2xl font-bold text-primary">{getStatusCount('accepted')}</div>
                <div className="text-sm text-muted-foreground">Accepted</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="text-2xl font-bold text-primary">{getStatusCount('rejected')}</div>
                <div className="text-sm text-muted-foreground">Rejected</div>
              </div>
            </div>

            {/* Application Type Summary */}
            <div key={`type-stats-${allApplications.length}`} className="grid grid-cols-3 gap-4 mb-8">
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="flex items-center justify-center mb-2">
                  <Briefcase className="h-6 w-6 text-primary mr-2" />
                  <div className="text-2xl font-bold text-primary">{getApplicationTypeCount('job')}</div>
                </div>
                <div className="text-sm text-muted-foreground">Job Applications</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="flex items-center justify-center mb-2">
                  <GraduationCap className="h-6 w-6 text-primary mr-2" />
                  <div className="text-2xl font-bold text-primary">{getApplicationTypeCount('internship')}</div>
                </div>
                <div className="text-sm text-muted-foreground">Internship Applications</div>
              </div>
              <div className="text-center p-4 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
                <div className="flex items-center justify-center mb-2">
                  <Globe className="h-6 w-6 text-primary mr-2" />
                  <div className="text-2xl font-bold text-primary">{getApplicationTypeCount('remote')}</div>
                </div>
                <div className="text-sm text-muted-foreground">Remote Applications</div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
              {/* Application Type Filter */}
              <Select value={applicationTypeFilter} onValueChange={(value: any) => setApplicationTypeFilter(value)}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center justify-between w-full">
                      <span>All Types</span>
                      <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">
                        {allApplications.length} total
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="job">
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <Briefcase className="h-4 w-4 text-green-600 mr-2" />
                        Jobs
                      </span>
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                        {getApplicationTypeCount('job')}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="internship">
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <GraduationCap className="h-4 w-4 text-orange-600 mr-2" />
                        Internships
                      </span>
                      <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                        {getApplicationTypeCount('internship')}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="remote">
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <Globe className="h-4 w-4 text-blue-600 mr-2" />
                        Remote
                      </span>
                      <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        {getApplicationTypeCount('remote')}
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              
              {/* Sort By */}
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="applied_at">Applied Date</SelectItem>
                  <SelectItem value="skill_match_percentage">Match %</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort Order */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="w-20"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search applicants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>

              {/* Position Filter */}
              <Select value={positionFilter || "all"} onValueChange={(value) => setPositionFilter(value === "all" ? "" : value)}>
                <SelectTrigger className="w-56">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Filter by position..." />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center justify-between w-full">
                      <span>All Positions</span>
                      <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">
                        {allApplications.length} total
                      </span>
                    </div>
                  </SelectItem>
                  {uniquePositions.map((position) => {
                    const count = allApplications.filter(app => app.job_data?.title === position).length;
                    return (
                      <SelectItem key={position} value={position}>
                        <div className="flex items-center justify-between w-full">
                          <span className="truncate">{position}</span>
                          <span className="ml-2 px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                            {count}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              
              <div className="flex items-center">
                <span className="text-sm text-muted-foreground mr-2">Found:</span>
                <Badge variant="outline" className="text-sm font-medium">
                  {sortedApplications.length} applicant{sortedApplications.length !== 1 ? 's' : ''}
                </Badge>
              </div>

              {/* Rows per page selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Show:</span>
                <Select value={rowsPerPage.toString()} onValueChange={(value) => {
                  setRowsPerPage(Number(value));
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">per page</span>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedRows.length > 0 && (
              <div className="flex items-center gap-4 mb-6 p-4 bg-muted rounded-lg border border-border">
                <span className="font-medium text-foreground">
                  Bulk update {selectedRows.length} selected applicant{selectedRows.length !== 1 ? 's' : ''}
                </span>
                <select
                  className="border border-border bg-input text-foreground rounded px-3 py-2"
                  value={bulkStatus}
                  onChange={e => setBulkStatus(e.target.value)}
                  disabled={isBulkUpdating}
                >
                  <option value="">Select status</option>
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
                <Button
                  size="sm"
                  onClick={handleBulkStatusUpdate}
                  disabled={isBulkUpdating || !bulkStatus}
                >
                  {isBulkUpdating ? 'Updating...' : 'Update'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedRows([]);
                    setBulkStatus("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-2 py-2 text-left text-foreground text-xs">
                      <input
                        type="checkbox"
                        id="select-all"
                        checked={isAllSelected}
                        onChange={handleSelectAll}
                        className="h-3 w-3 rounded border-border text-primary focus:ring-primary bg-input"
                      />
                    </th>
                    <th className="px-2 py-2 text-left text-foreground text-xs">
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-3 w-3 text-muted-foreground" />
                        Type
                      </div>
                    </th>
                    <th className="px-2 py-2 text-left text-foreground text-xs">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3 text-muted-foreground" />
                        Candidate
                      </div>
                    </th>
                    <th className="px-2 py-2 text-left text-foreground text-xs">
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3 text-muted-foreground" />
                        Position
                      </div>
                    </th>
                    <th className="px-2 py-2 text-left text-foreground text-xs">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        Email
                      </div>
                    </th>
                    <th className="px-2 py-2 text-center text-foreground text-xs">
                      <div className="flex items-center justify-center gap-1">
                        <Percent className="h-3 w-3 text-muted-foreground" />
                        Match %
                      </div>
                    </th>
                    <th className="px-2 py-2 text-center text-foreground text-xs">
                      <div className="flex items-center justify-center gap-1">
                        <CheckCircle className="h-3 w-3 text-muted-foreground" />
                        Status
                      </div>
                    </th>
                    <th className="px-2 py-2 text-center text-foreground text-xs">
                      <div className="flex items-center justify-center gap-1">
                        <MoreHorizontal className="h-3 w-3 text-muted-foreground" />
                        Actions
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedApplications.map((app: RecruiterApplication) => (
                    <tr key={app.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="px-2 py-2">
                        <input
                          type="checkbox"
                          id={`select-${app.id}`}
                          checked={selectedRows.includes(app.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRows(prev => [...prev, app.id]);
                              setActiveStatusEditRowId(app.id);
                              setPendingStatus(app.status || "pending");
                            } else {
                              setSelectedRows(prev => prev.filter(id => id !== app.id));
                              setActiveStatusEditRowId(null);
                            }
                          }}
                          className="h-3 w-3 rounded border-border text-primary focus:ring-primary bg-input"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Badge variant={getApplicationTypeBadgeVariant(app.application_type)} className="inline-flex items-center gap-1 text-xs">
                          {getApplicationTypeIcon(app.application_type)}
                          <span className="capitalize">{app.application_type}</span>
                        </Badge>
                      </td>
                      <td className="px-2 py-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={app.profiles?.avatar_url || ''} />
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {(app.profiles?.full_name || 'A').split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{app.profiles?.full_name || 'Anonymous'}</div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(app.applied_at), 'MMM dd')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <div className="text-xs font-medium truncate">{app.job_data?.title || 'N/A'}</div>
                        {app.job_data?.company && (
                          <div className="text-xs text-muted-foreground truncate">{app.job_data.company}</div>
                        )}
                      </td>
                      <td className="px-2 py-2">
                        <div className="text-xs truncate">{app.profiles?.email || ''}</div>
                        {app.profiles?.phone_number && (
                          <div className="text-xs text-muted-foreground">{app.profiles.phone_number}</div>
                        )}
                      </td>
                      <td className="px-2 py-2 text-center">
                        {app.skill_match_percentage !== null ? (
                          <Badge variant={
                            app.skill_match_percentage >= 80 ? 'default' :
                            app.skill_match_percentage >= 60 ? 'secondary' :
                            'destructive'
                          } className="text-xs">
                            {app.skill_match_percentage}%
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-center">
                        <div className="space-y-1">
                          <RecruiterStatusBadge status={app.status || 'pending'} />
                          <Select
                            value={app.status || 'pending'}
                            onValueChange={(value) => handleStatusUpdate(app.id, value, app.application_type)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <SelectTrigger className="h-6 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="reviewed">Reviewed</SelectItem>
                              <SelectItem value="shortlisted">Shortlisted</SelectItem>
                              <SelectItem value="accepted">Accepted</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                      <td className="px-2 py-2 text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedApplicant(app)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditDialog(app)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Notes
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              navigator.clipboard.writeText(app.profiles?.email || '');
                              toast.success('Email copied to clipboard');
                            }}>
                              <Send className="h-4 w-4 mr-2" />
                              Copy Email
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              const resumeUrl = resumeAnalyses[app.user_id]?.[0]?.resume_url;
                              if (resumeUrl) {
                                window.open(resumeUrl, '_blank');
                              } else {
                                toast.error('Resume not available');
                              }
                            }}>
                              <Download className="h-4 w-4 mr-2" />
                              Download Resume
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          
            {/* Empty State */}
            {sortedApplications.length === 0 && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-foreground">No applicants found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or search criteria.
                </p>
              </div>
            )}

            {/* Pagination Controls */}
            {sortedApplications.length > 0 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, sortedApplications.length)} of {sortedApplications.length} applicants
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="w-8 h-8 p-0"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Notes and Feedback Dialog */}
      <Dialog open={!!editingApplication} onOpenChange={() => setEditingApplication(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Edit Notes & Feedback</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Notes</label>
              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add notes about this candidate..."
                className="w-full mt-1 p-2 border border-border bg-input text-foreground rounded-md resize-none focus:ring-primary focus:border-primary"
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Recruiter Feedback</label>
              <textarea
                value={editFeedback}
                onChange={(e) => setEditFeedback(e.target.value)}
                placeholder="Add feedback about this candidate..."
                className="w-full mt-1 p-2 border border-border bg-input text-foreground rounded-md resize-none focus:ring-primary focus:border-primary"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingApplication(null)}
                disabled={isEditing}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateNotesAndFeedback}
                disabled={isEditing}
              >
                {isEditing ? 'Updating...' : 'Update'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cover Letter Dialog */}
      <Dialog open={!!selectedApplicant} onOpenChange={() => setSelectedApplicant(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Cover Letter - {selectedApplicant?.profiles?.full_name || 'Applicant'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Position</label>
              <div className="text-sm text-foreground p-2 bg-muted rounded border border-border">
                {selectedApplicant?.job_data?.title || 'N/A'} at {selectedApplicant?.job_data?.company || 'N/A'}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Cover Letter</label>
              <div className="text-sm text-foreground p-4 bg-muted rounded border border-border max-h-96 overflow-y-auto whitespace-pre-wrap">
                {selectedApplicant?.cover_letter || 'No cover letter provided'}
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={() => setSelectedApplicant(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </RecruiterLayout>
  );
};

export default ViewApplicants;

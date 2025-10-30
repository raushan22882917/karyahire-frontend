import React, { useState } from 'react';
import { useInternships } from '../hooks/useInternships';
import { useJobFilters } from '../hooks/useJobs';
import { useSkillMatch, calculateSkillMatch } from '../hooks/useSkillMatch';
import Navigation from '@/components/Navigation';
import { InternshipCard } from '@/components/cards';
import JobFilters, { JobFilters as JobFiltersType } from '@/components/JobFilters';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X, Zap, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useJobApplication } from '@/hooks/useJobApplication';
import { useAllApplications } from '@/hooks/useAllApplications';

const InternshipList = () => {
  const { data: filterOptions } = useJobFilters();
  const { data: userSkills, isLoading: skillsLoading } = useSkillMatch();
  const { user } = useAuth();
  const applyMutation = useJobApplication();
  const { data: allApplications, isLoading: applicationsLoading } = useAllApplications();
  
  // Initialize filters state
  const [filters, setFilters] = useState<JobFiltersType>({
    searchTerm: '',
    location: '',
    jobType: '',
    experienceLevel: '',
    salaryMin: 0,
    salaryMax: 500000,
    skills: [] as string[],
    datePosted: 'all',
    dateRange: {
      startDate: null,
      endDate: null
    },
    isRemote: false,
    isActive: true,
    applyType: 'all'
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [filterMode, setFilterMode] = useState<'all' | 'quick-apply' | 'apply-now'>('all');
  const jobsPerPage = 10;

  // Use the enhanced useInternships hook with filters
  const { data: jobsData, isLoading, error } = useInternships(filters, currentPage, jobsPerPage);
  
  const jobs = jobsData?.data || [];
  const totalJobs = jobsData?.count || 0;
  const totalPages = jobsData?.totalPages || 1;

  // Get a Set of job_ids the user has applied for
  const appliedJobIds = new Set((allApplications || [])
    .filter(app => app.job_category === 'internship' && app.internship_id)
    .map(app => app.internship_id!));

  // Calculate skill match for each job
  const jobsWithMatch = jobs.map(job => {
    const matchPercentage = userSkills && job.skills_required
      ? calculateSkillMatch(userSkills, job.skills_required)
      : 0;
    return { ...job, matchPercentage };
  }).sort((a, b) => {
    // First sort by match percentage (descending)
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    // Then sort by posting date (latest first)
    if (a.posted_date && b.posted_date) {
      return new Date(b.posted_date).getTime() - new Date(a.posted_date).getTime();
    }
    return 0;
  });

  // Filter jobs based on filter mode and remove applied jobs
  const filteredJobs = jobsWithMatch.filter(job => {
    // Exclude jobs the user has already applied for
    if (appliedJobIds.has(job.id)) return false;
    switch (filterMode) {
      case 'quick-apply':
        // Show only jobs eligible for quick apply (80%+ skill match and internal jobs)
        return job.matchPercentage >= 80 && job.recruiter_id;
      case 'apply-now':
        // Show only jobs eligible for apply now (external jobs with URL)
        return !job.recruiter_id && job.external_url;
      default:
        // Show all jobs
        return true;
    }
  });

  const handleFiltersChange = (newFilters: JobFiltersType) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleClearFilters = () => {
    setFilters({
      searchTerm: '',
      location: '',
      jobType: '',
      experienceLevel: '',
      salaryMin: 0,
      salaryMax: 500000,
      skills: [] as string[],
      datePosted: 'all',
      dateRange: {
        startDate: null,
        endDate: null
      },
      isRemote: false,
      isActive: true,
      applyType: 'all'
    });
    setCurrentPage(1);
  };

  const handleFilterModeChange = (mode: 'all' | 'quick-apply' | 'apply-now') => {
    setFilterMode(mode);
    setCurrentPage(1);
  };

  const hasActiveFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value !== '';
    if (typeof value === 'number') return value > 0;
    if (typeof value === 'boolean') return value;
    return false;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
        <Navigation />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading internships...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
        <Navigation />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-orange-400">Error Loading Internships</h2>
            <p className="text-gray-400">Unable to load internships. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Filters */}
          <div className="lg:col-span-1">
            <JobFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
              filterMode={filterMode}
              onFilterModeChange={handleFilterModeChange}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                {filterMode === 'quick-apply' 
                  ? 'Quick Apply Internships' 
                  : filterMode === 'apply-now' 
                    ? 'External Internships' 
                    : 'All Internships'}
                <span className="ml-2 text-sm font-normal text-orange-400">
                  ({filteredJobs.length} {filteredJobs.length === 1 ? 'internship' : 'internships'})
                </span>
              </h2>
            </div>

            {/* Filter Mode Info */}
            {filterMode !== 'all' && (
              <div className={`border rounded-lg p-4 mb-6 ${
                filterMode === 'quick-apply' 
                  ? 'bg-orange-500/10 border-orange-500/20' 
                  : 'bg-orange-500/10 border-orange-500/20'
              }`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3">
                    {filterMode === 'quick-apply' ? (
                      <div className="p-1.5 rounded-full bg-orange-500/20">
                        <Zap className="h-5 w-5 text-orange-400" />
                      </div>
                    ) : (
                      <div className="p-1.5 rounded-full bg-orange-500/20">
                        <ExternalLink className="h-5 w-5 text-orange-400" />
                      </div>
                    )}
                    <div>
                      <h3 className={`text-sm font-medium text-orange-300`}>
                        {filterMode === 'quick-apply' 
                          ? 'Quick Apply Internships' 
                          : 'External Internships'}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {filterMode === 'quick-apply' 
                          ? 'Showing internships eligible for Quick Apply (80%+ skill match, internal positions)'
                          : 'Showing external internships with direct application links'}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-xs border-orange-500/30 text-orange-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:text-white"
                    onClick={() => handleFilterModeChange('all')}
                  >
                    <X className="h-3.5 w-3.5 mr-1.5" />
                    Clear Filter
                  </Button>
                </div>
              </div>
            )}

            {/* Internship Cards */}
            <div className="space-y-4">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <InternshipCard 
                    key={job.id}
                    internship={job} 
                    matchPercentage={job.matchPercentage}
                    showApplyButton={true}
                    alreadyApplied={appliedJobIds.has(job.id)}
                    className="bg-gray-800/50 border border-gray-700/50 hover:border-orange-500/30 transition-colors"
                  />
                ))
              ) : (
                <div className="text-center py-12 bg-gray-800/30 rounded-lg border border-dashed border-gray-700/50">
                  <Search className="h-12 w-12 mx-auto text-gray-600 mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-1">No internships found</h3>
                  <p className="text-sm text-gray-500 max-w-md mx-auto">
                    {hasActiveFilters || filterMode !== 'all'
                      ? 'Try adjusting your filters or search criteria'
                      : 'There are currently no internships available. Please check back later.'}
                  </p>
                  {(hasActiveFilters || filterMode !== 'all') && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4 border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/50"
                      onClick={() => {
                        handleClearFilters();
                        handleFilterModeChange('all');
                      }}
                    >
                      <X className="h-3.5 w-3.5 mr-1.5" />
                      Clear all filters
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && filteredJobs.length > 0 && (
              <div className="flex justify-center mt-8 gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/50 hover:text-orange-300 transition-colors"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                  // Calculate page number based on current page and total pages
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = idx + 1;
                  } else if (currentPage <= 3) {
                    pageNum = idx + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + idx;
                  } else {
                    pageNum = currentPage - 2 + idx;
                  }
                  
                  if (pageNum > totalPages) return null;
                  
                  return (
                    <Button 
                      key={pageNum} 
                      variant={currentPage === pageNum ? 'default' : 'outline'} 
                      size="sm" 
                      className={`${
                        currentPage === pageNum 
                          ? 'bg-orange-500 border-orange-500 hover:bg-orange-600 hover:border-orange-600' 
                          : 'border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/50 hover:text-orange-300'
                      } transition-colors`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <span className="flex items-center px-3 text-sm text-gray-400">
                    ...
                  </span>
                )}
                {totalPages > 5 && currentPage < totalPages - 1 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/50 hover:text-orange-300 transition-colors"
                    onClick={() => setCurrentPage(totalPages)}
                  >
                    {totalPages}
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/50 hover:text-orange-300 transition-colors"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1">
            {/* Right sidebar content can be added here in the future */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipList;

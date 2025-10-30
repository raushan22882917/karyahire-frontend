import React, { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import JobCard from '@/components/JobCard';
import { useJobs } from '@/hooks/useJobs';
import { useInternships } from '@/hooks/useInternships';

import { useSkillMatch, calculateSkillMatch } from '@/hooks/useSkillMatch';
import { useAllApplications } from '@/hooks/useAllApplications';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Settings, Zap } from 'lucide-react';

const JOB_TYPES = [
  { id: 'jobs', label: 'Jobs' },
  { id: 'internships', label: 'Internships' },
];

const RecommendedJobsTabs = () => {
  const [tab, setTab] = useState('jobs');
  const [autoApplyFields, setAutoApplyFields] = useState<string[]>([]);
  const { data: jobsData, isLoading: jobsLoading } = useJobs();
  const { data: internshipsData, isLoading: internshipsLoading } = useInternships();

  const { data: userSkills = [] } = useSkillMatch();
  const { data: allApplications = [] } = useAllApplications();

  // Get set of applied job IDs
  const appliedJobIds = new Set((allApplications || []).map(app => app.job_id));

  // Helper to filter by match percentage > 80, not already applied, and has quick apply
  const filterByMatchAndNotApplied = (items, getSkills) => {
    if (!userSkills || userSkills.length === 0) return [];
    return (items || []).filter(item => {
      // Skip if already applied or not a quick apply job
      if (appliedJobIds.has(item.id) || item.button_status !== 'quick apply') return false;
      const jobSkills = getSkills(item);
      if (!jobSkills || jobSkills.length === 0) return false;
      const match = calculateSkillMatch(userSkills, jobSkills);
      return match > 80;
    });
  };

  return (
    <Card className="bg-gray-900/80 backdrop-blur-sm shadow-xl border border-orange-500/20 rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <div className="flex justify-between items-center px-6 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            <h3 className="text-xl font-semibold text-white">Quick Apply Jobs</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-orange-300">
              Auto Apply: {autoApplyFields.length > 0 ? 'Active' : 'Inactive'}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-1.5 rounded-full hover:bg-gray-800 transition-colors">
                  <Settings className="h-4 w-4 text-orange-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-gray-800 border border-orange-500/20">
                <div className="px-2 py-1.5 text-sm font-medium text-orange-400">
                  Auto-apply to job type:
                </div>
                {JOB_TYPES.map((field) => (
                  <DropdownMenuItem
                    key={field.id}
                    className="flex items-center justify-between text-gray-200 hover:bg-gray-700 focus:bg-gray-700 focus:text-white"
                    onSelect={(e) => {
                      e.preventDefault();
                      setAutoApplyFields(prev => 
                        prev.includes(field.id)
                          ? prev.filter(id => id !== field.id)
                          : [...prev, field.id]
                      );
                    }}
                  >
                    <span>{field.label}</span>
                    {autoApplyFields.includes(field.id) && (
                      <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-2 mx-4 bg-gray-800 p-1 rounded-lg">
            <TabsTrigger 
              value="jobs"
              className="data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-colors"
            >
              Jobs
            </TabsTrigger>
            <TabsTrigger 
              value="internships"
              className="data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-colors"
            >
              Internships
            </TabsTrigger>
          </TabsList>
          <TabsContent value="jobs">
            {jobsLoading ? (
              <div className="text-center py-6 text-orange-300">Loading quick apply jobs...</div>
            ) : filterByMatchAndNotApplied(jobsData?.data, job => job.skills_required).length ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto px-4 pb-4">
                {filterByMatchAndNotApplied(jobsData?.data, job => job.skills_required).map((job) => (
                  <JobCard 
                    key={job.id} 
                    job={job} 
                    jobCategory="jobs" 
                    matchPercentage={calculateSkillMatch(userSkills, job.skills_required)}
                    autoApplyFromDashboard={autoApplyFields.includes('jobs')}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-orange-300">No quick apply jobs available. Check back later!</div>
            )}
          </TabsContent>
          <TabsContent value="internships">
            {internshipsLoading ? (
              <div className="text-center py-6 text-orange-300">Loading quick apply internships...</div>
            ) : filterByMatchAndNotApplied(internshipsData?.data, intern => intern.skills_required).length ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto px-4 pb-4">
                {filterByMatchAndNotApplied(internshipsData?.data, intern => intern.skills_required).map((intern) => (
                  <JobCard 
                    key={intern.id} 
                    job={intern} 
                    jobCategory="internship" 
                    matchPercentage={calculateSkillMatch(userSkills, intern.skills_required)}
                    autoApplyFromDashboard={autoApplyFields.includes('internships')}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-orange-300">No quick apply internships available. Check back later!</div>
            )}
          </TabsContent>

        </Tabs>
      </CardContent>
    </Card>
  );
};

export default RecommendedJobsTabs; 
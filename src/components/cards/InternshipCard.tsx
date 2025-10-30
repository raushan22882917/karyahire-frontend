import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, DollarSign, Calendar, ExternalLink, Briefcase, Building2, CheckCircle2, Zap, Clock, GraduationCap } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import SkillMatchBadge from '../SkillMatchBadge';
import { useSkillMatch, calculateSkillMatch } from '@/hooks/useSkillMatch';
import { useJobApplication } from '@/hooks/useJobApplication';
import { useJobApplicationStatus } from '@/hooks/useJobApplicationStatus';
import { useAuth } from '@/contexts/AuthContext';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { Internship } from '@/types/job';

interface InternshipCardProps {
  internship: Internship;
  matchPercentage?: number;
  showApplyButton?: boolean;
  autoApplyFromDashboard?: boolean;
  alreadyApplied?: boolean;
  className?: string;
}

const InternshipCard = ({ 
  internship, 
  matchPercentage: propMatchPercentage,
  showApplyButton = true,
  autoApplyFromDashboard = false,
  alreadyApplied = false,
  className = ''
}: InternshipCardProps) => {
  const { user } = useAuth();
  const { data: userSkills } = useSkillMatch();
  const applyMutation = useJobApplication();
  const { data: hasApplied, isLoading: isCheckingApplication } = useJobApplicationStatus({ 
    jobId: internship.id, 
    jobCategory: 'internship' 
  });

  // Calculate match percentage if not provided
  const matchPercentage = propMatchPercentage !== undefined 
    ? propMatchPercentage 
    : userSkills && internship.skills_required
      ? calculateSkillMatch(userSkills, internship.skills_required)
      : 0;

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Recently';
    try {
      const date = parseISO(dateString);
      return isValid(date) ? format(date, 'MMM dd, yyyy HH:mm') : 'Recently';
    } catch {
      return 'Recently';
    }
  };

  const formatStipend = (stipend?: number) => {
    if (!stipend) return 'Unpaid';
    return `₹${stipend.toLocaleString()}/month`;
  };

  const handleQuickApply = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert('Please log in to apply for internships');
      return;
    }

    if (matchPercentage < 80) {
      alert(`Your skill match percentage (${matchPercentage}%) is below the required 80% threshold for this internship.`);
      return;
    }

    applyMutation.mutate({
      jobId: internship.id,
      jobCategory: 'internship',
      coverLetter: `I am interested in the ${internship.title} internship and believe my skills align well with your requirements.`,
      skillMatchPercentage: matchPercentage
    });
  };

  const handleExternalApply = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (internship.external_url) {
      window.open(internship.external_url, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    if (
      autoApplyFromDashboard &&
      internship.recruiter_id &&
      matchPercentage >= 80 &&
      !hasApplied &&
      !applyMutation.isPending &&
      !isCheckingApplication &&
      user
    ) {
      applyMutation.mutate({
        jobId: internship.id,
        jobCategory: 'internship',
        coverLetter: `I am interested in the ${internship.title} internship and believe my skills align well with your requirements (Auto Applied from Dashboard).`,
        skillMatchPercentage: matchPercentage
      });
    }
  }, [autoApplyFromDashboard, internship.recruiter_id, matchPercentage, hasApplied, applyMutation, internship.id, internship.title, user, isCheckingApplication]);

  return (
    <Card className={`group relative overflow-hidden transition-all duration-300 hover:shadow-lg dark:hover:shadow-blue-500/10 ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <CardContent className="p-6 relative">
        {/* Skill Match Badge in top right */}
        <div className="absolute top-4 right-4 z-10">
          <SkillMatchBadge matchPercentage={matchPercentage} />
        </div>
        
        {/* Quick Apply Eligibility Indicator */}
        {/* {internship.recruiter_id && matchPercentage >= 80 && (
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs font-medium">
              <Zap className="h-3 w-3 mr-1" />
              Quick Apply Eligible
            </Badge>
          </div>
        )} */}

        {/* External Internship Indicator */}
        {!internship.recruiter_id && internship.external_url && (
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs font-medium">
              <ExternalLink className="h-3 w-3 mr-1" />
              External Internship
            </Badge>
          </div>
        )}

      
        
        <div className="flex items-start gap-4">
          {/* Company Logo */}
          {internship.companies?.logo_url ? (
            <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-700/50 group-hover:border-blue-500/50 transition-colors">
              <img 
                src={internship.companies.logo_url} 
                alt={internship.companies.name || internship.company || 'Company'} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500/90 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm hidden">
                {(internship.companies.name || internship.company)?.charAt(0) || 'C'}
              </div>
            </div>
          ) : (
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500/90 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 border border-blue-500/30 group-hover:border-blue-400/50 transition-colors">
              {(internship.companies?.name || internship.company)?.charAt(0) || 'C'}
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            {/* Internship Title and Company */}
            <div className="mb-2">
              <h3 className="text-lg font-semibold text-gray-100 group-hover:text-blue-400 transition-colors">
                {internship.title}
              </h3>
              <p className="text-blue-300/90 font-medium flex items-center">
                <Building2 className="h-4 w-4 mr-1.5 flex-shrink-0" />
                <span className="truncate">{internship.companies?.name || internship.company || 'Company'}</span>
              </p>
            </div>

            {/* Internship Details */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-3">
              {internship.location && (
                <div className="flex items-center gap-1.5 bg-gray-800/60 px-2.5 py-1 rounded-full border border-gray-700/50 group-hover:border-blue-500/30 transition-colors">
                  <MapPin className="h-3.5 w-3.5 text-blue-400/80" />
                  <span className="text-xs">{internship.location}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 bg-gray-800/60 px-2.5 py-1 rounded-full border border-gray-700/50 group-hover:border-blue-500/30 transition-colors">
                <Briefcase className="h-3.5 w-3.5 text-blue-400/80" />
                <span className="text-xs">{internship.job_type}</span>
              </div>
              {internship.duration && (
                <div className="flex items-center gap-1.5 bg-gray-800/60 px-2.5 py-1 rounded-full border border-gray-700/50 group-hover:border-blue-500/30 transition-colors">
                  <Clock className="h-3.5 w-3.5 text-blue-400/80" />
                  <span className="text-xs">{internship.duration}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 bg-gray-800/60 px-2.5 py-1 rounded-full border border-gray-700/50 group-hover:border-blue-500/30 transition-colors">
                <DollarSign className="h-3.5 w-3.5 text-blue-400/80" />
                <span className="text-xs">{formatStipend(internship.stipend)}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-800/60 px-2.5 py-1 rounded-full border border-gray-700/50 group-hover:border-blue-500/30 transition-colors">
                <Calendar className="h-3.5 w-3.5 text-blue-400/80" />
                <span className="text-xs">{formatDate(internship.posted_date)}</span>
              </div>
            </div>

            {/* Skills */}
            {internship.skills_required && internship.skills_required.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-gray-300">Required Skills:</span>
                  <span className="text-xs text-blue-400">
                    {matchPercentage}% match
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {internship.skills_required.slice(0, 4).map((skill, index) => {
                    const isMatched = userSkills && userSkills.some(userSkill => {
                      const normalizedUserSkill = userSkill.toLowerCase().trim();
                      const normalizedJobSkill = skill.toLowerCase().trim();
                      return normalizedUserSkill.includes(normalizedJobSkill) || 
                             normalizedJobSkill.includes(normalizedUserSkill);
                    });
                    
                    return (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className={`text-xs font-medium border transition-colors ${
                          isMatched 
                            ? 'bg-green-500/20 text-green-300 border-green-500/30' 
                            : 'bg-gray-800/80 text-blue-200 border-blue-500/20'
                        }`}
                      >
                        {skill}
                        {isMatched && <CheckCircle2 className="h-3 w-3 ml-1 text-green-400" />}
                      </Badge>
                    );
                  })}
                  {internship.skills_required.length > 4 && (
                    <Badge 
                      variant="outline" 
                      className="text-xs bg-gray-800/80 text-gray-400 border-gray-700 hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-300 transition-colors"
                    >
                      +{internship.skills_required.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {internship.position && (
                  <Badge variant="outline" className="text-xs text-white">
                    {internship.position}
                  </Badge>
                )}
                {internship.education_required && (
                  <Badge variant="outline" className="text-xs text-blue-300 border-blue-500/30">
                    {internship.education_required}
                  </Badge>
                )}
              </div>
              
              <div className="flex gap-2">
                {!alreadyApplied && (
                  <>
                    {/* Show Quick Apply button when recruiter_id exists (internal internships) */}
                    {internship.recruiter_id && showApplyButton && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              className={`${
                                hasApplied 
                                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                                  : matchPercentage >= 80 
                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-blue-500/25' 
                                    : 'bg-gray-400 hover:bg-gray-500 text-white cursor-not-allowed'
                              } border-0 transition-all duration-200 font-medium`}
                              size="sm"
                              onClick={handleQuickApply}
                              disabled={applyMutation.isPending || matchPercentage < 80 || hasApplied || isCheckingApplication}
                            >
                              {isCheckingApplication 
                                ? 'Checking...' 
                                : hasApplied 
                                  ? '✓ Applied' 
                                  : applyMutation.isPending 
                                    ? 'Applying...' 
                                    : matchPercentage >= 80 
                                      ? '⚡ Quick Apply'
                                      : `Quick Apply (${matchPercentage}%)`}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            {hasApplied
                              ? 'You have already applied for this internship'
                              : matchPercentage < 80
                                ? `Skill match: ${matchPercentage}% (80% required for Quick Apply)`
                                : `Skill match: ${matchPercentage}% - Eligible for Quick Apply!`}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    
                    {/* Show Apply Now button when no recruiter_id (external internships) */}
                    {!internship.recruiter_id && internship.external_url && showApplyButton && (
                      <Button 
                        className="bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                        onClick={handleExternalApply}
                        disabled={!internship.external_url}
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                        Apply Now
                      </Button>
                    )}
                    
                    {/* Show message when no recruiter_id and no external URL */}
                    {!internship.recruiter_id && !internship.external_url && showApplyButton && (
                      <Button 
                        className="bg-gray-500 hover:bg-gray-600 text-white cursor-not-allowed"
                        size="sm"
                        disabled={true}
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                        No Apply Link
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InternshipCard;

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter, X, Search, MapPin, Briefcase, BarChart2, DollarSign, Zap, ExternalLink } from 'lucide-react';

export interface JobFilters {
  searchTerm: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  salaryMin: number;
  salaryMax: number;
  skills: string[];
  datePosted: string;
  dateRange: {
    startDate: Date | null;
    endDate: Date | null;
  };
  isRemote: boolean;
  isActive: boolean;
  applyType: string;
}

interface JobFiltersProps {
  filters: JobFilters;
  onFiltersChange: (filters: JobFilters) => void;
  onClearFilters: () => void;
  filterMode: 'all' | 'quick-apply' | 'apply-now';
  onFilterModeChange: (mode: 'all' | 'quick-apply' | 'apply-now') => void;
}

const JobFilters: React.FC<JobFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  filterMode,
  onFilterModeChange
}) => {
  const [localFilters, setLocalFilters] = useState<JobFilters>(filters);

  // Predefined options
  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Remote'];
  const experienceLevels = ['Entry Level', 'Mid', 'Senior'];
  const salaryRanges = [
    { min: 0, max: 50000, label: 'Up to $50k' },
    { min: 50000, max: 100000, label: '$50k - $100k' },
    { min: 100000, max: 200000, label: '$100k+' }
  ];

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const updateFilter = (key: keyof JobFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value !== '';
    if (typeof value === 'number') return value > 0;
    if (typeof value === 'boolean') return value;
    return false;
  });

  return (
    <Card className="bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm">
      <CardContent className="p-6">
        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-6 p-4 bg-gray-800/30 rounded-lg border border-orange-500/20">
            <h4 className="font-medium text-orange-400 mb-3 flex items-center">
              <Filter className="h-4 w-4 mr-2" />
              Active Filters
            </h4>
            <div className="flex flex-wrap gap-2">
              {filters.searchTerm && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Search: {filters.searchTerm}
                </Badge>
              )}
              {filters.location && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Location: {filters.location}
                </Badge>
              )}
              {filters.jobType && filters.jobType !== 'all' && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Type: {filters.jobType}
                </Badge>
              )}
              {filters.experienceLevel && filters.experienceLevel !== 'all' && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Level: {filters.experienceLevel}
                </Badge>
              )}
              {filters.skills.length > 0 && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Skills: {filters.skills.length}
                </Badge>
              )}
              {filters.isRemote && (
                <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20">
                  Remote Only
                </Badge>
              )}
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-3 border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/50"
              onClick={onClearFilters}
            >
              <X className="h-3.5 w-3.5 mr-1.5" />
              Clear all filters
            </Button>
          </div>
        )}

        {/* Search Term */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <Search className="h-4 w-4 mr-2" />
            Search Jobs
          </h4>
          <Input
            placeholder="Search by title, description, or keywords..."
            value={localFilters.searchTerm}
            onChange={(e) => updateFilter('searchTerm', e.target.value)}
            className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400"
          />
        </div>

        {/* Location Filter */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <MapPin className="h-4 w-4 mr-2" />
            Location
          </h4>
          <Input
            placeholder="Enter location..."
            value={localFilters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
            className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400 mb-2"
          />
         
        </div>

        {/* Job Type Quick Filters */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <Briefcase className="h-4 w-4 mr-2" />
            Job Type
          </h4>
          <div className="space-y-2">
            {jobTypes.map((type) => (
              <label key={type} className="flex items-center group cursor-pointer">
                <div className="relative flex items-center">
                  <input 
                    type="radio" 
                    name="quickJobType" 
                    className="sr-only"
                    checked={localFilters.jobType === type}
                    onChange={() => updateFilter('jobType', type)}
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center transition-colors ${
                    localFilters.jobType === type 
                      ? 'border-orange-500 bg-orange-500' 
                      : 'border-gray-600 group-hover:border-orange-400'
                  }`}>
                    {localFilters.jobType === type && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                </div>
                <span className="text-sm text-gray-300 group-hover:text-orange-300 transition-colors">{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience Level Quick Filters */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <BarChart2 className="h-4 w-4 mr-2" />
            Experience Level
          </h4>
          <div className="space-y-2">
            {experienceLevels.map((level) => (
              <label key={level} className="flex items-center group cursor-pointer">
                <div className="relative flex items-center">
                  <input 
                    type="radio" 
                    name="quickExperience" 
                    className="sr-only"
                    checked={localFilters.experienceLevel === level}
                    onChange={() => updateFilter('experienceLevel', level)}
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center transition-colors ${
                    localFilters.experienceLevel === level 
                      ? 'border-orange-500 bg-orange-500' 
                      : 'border-gray-600 group-hover:border-orange-400'
                  }`}>
                    {localFilters.experienceLevel === level && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                </div>
                <span className="text-sm text-gray-300 group-hover:text-orange-300 transition-colors">{level}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Salary Quick Filters */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <DollarSign className="h-4 w-4 mr-2" />
            Salary Range
          </h4>
          <div className="space-y-2">
            {salaryRanges.map((range) => (
              <label key={range.label} className="flex items-center group cursor-pointer">
                <div className="relative flex items-center">
                  <input 
                    type="radio" 
                    name="quickSalary" 
                    className="sr-only"
                    checked={localFilters.salaryMin === range.min && localFilters.salaryMax === range.max}
                    onChange={() => updateFilter('salaryMin', range.min)}
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-2 flex items-center justify-center transition-colors ${
                    localFilters.salaryMin === range.min && localFilters.salaryMax === range.max
                      ? 'border-orange-500 bg-orange-500' 
                      : 'border-gray-600 group-hover:border-orange-400'
                  }`}>
                    {localFilters.salaryMin === range.min && localFilters.salaryMax === range.max && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                </div>
                <span className="text-sm text-gray-300 group-hover:text-orange-300 transition-colors">{range.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filter Mode Buttons */}
        <div className="mb-6">
          <h4 className="font-medium text-orange-400 mb-3 flex items-center">
            <Filter className="h-4 w-4 mr-2" />
            Filter Mode
          </h4>
          <div className="space-y-2">
            <Button 
              variant={filterMode === 'all' ? 'default' : 'outline'}
              size="sm" 
              className={`w-full text-xs transition-all ${
                filterMode === 'all' 
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-orange-600' 
                  : 'bg-transparent text-orange-400 border-orange-500/50 hover:bg-orange-500/10 hover:border-orange-500/80 hover:text-orange-300'
              }`}
              onClick={() => onFilterModeChange('all')}
            >
              All Jobs
            </Button>
            <Button 
              variant={filterMode === 'quick-apply' ? 'default' : 'outline'}
              size="sm" 
              className={`w-full text-xs transition-all ${
                filterMode === 'quick-apply' 
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-orange-600' 
                  : 'bg-transparent text-orange-400 border-orange-500/50 hover:bg-orange-500/10 hover:border-orange-500/80 hover:text-orange-300'
              }`}
              onClick={() => onFilterModeChange('quick-apply')}
            >
              <Zap className="h-3.5 w-3.5 mr-1.5" />
              Quick Apply
            </Button>
            <Button 
              variant={filterMode === 'apply-now' ? 'default' : 'outline'}
              size="sm" 
              className={`w-full text-xs transition-all ${
                filterMode === 'apply-now' 
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-orange-600' 
                  : 'bg-transparent text-orange-400 border-orange-500/50 hover:bg-orange-500/10 hover:border-orange-500/80 hover:text-orange-300'
              }`}
              onClick={() => onFilterModeChange('apply-now')}
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
              Apply Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default JobFilters;

// Common job interface that all job types extend
export interface BaseJob {
  id: string;
  title: string;
  description: string | null;
  job_type: string;
  experience_level: string | null;
  location: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_type: string | null;
  skills_required: string[] | null;
  education_required: string | null;
  posted_date: string | null;
  deadline: string | null;
  is_active: boolean | null;
  requirements: string | null;
  benefits: string | null;
  position: string | null;
  company: string | null;
  company_id: string | null;
  recruiter_id: string | null;
  external_url: string | null;
  created_at: string | null;
}

// Company information interface
export interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  location: string | null;
}

// Recruiter profile interface
export interface RecruiterProfile {
  id: string;
  company_name: string | null;
  company_logo: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

// Regular job interface
export interface Job extends BaseJob {
  companies: Company | null;
  recruiter_profile: RecruiterProfile | null;
}

// Internship interface
export interface Internship extends BaseJob {
  companies: Company | null;
  recruiter_profile: RecruiterProfile | null;
  duration?: string | null;
  stipend?: number | null;
}

// Remote job interface
export interface RemoteJob extends BaseJob {
  companies: Company | null;
  recruiter_profile: RecruiterProfile | null;
  is_remote?: boolean | null;
  timezone?: string | null;
}

// Union type for all job types
export type AnyJob = Job | Internship | RemoteJob;

// Job category type
export type JobCategory = 'jobs' | 'internship' | 'remote';

// Job filters interface
export interface JobFilters {
  searchTerm: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  salaryMin: number;
  salaryMax: number;
  skills: string[];
  datePosted: string;
  isRemote: boolean;
  isActive: boolean;
  applyType: string;
}

// Job application interface
export interface JobApplication {
  id: string;
  job_id: string;
  user_id: string;
  job_category: JobCategory;
  cover_letter: string;
  skill_match_percentage: number;
  status: string;
  applied_at: string;
  job?: AnyJob;
}

// Internship application interface
export interface InternshipApplication {
  id: string;
  internship_id: string;
  user_id: string;
  cover_letter: string | null;
  resume_url: string | null;
  skill_match_percentage: number | null;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
  applied_at: string | null;
  updated_at: string | null;
  notes: string | null;
  recruiter_feedback: string | null;
}

// Internship application with details
export interface InternshipApplicationWithDetails extends InternshipApplication {
  internship?: Internship | null;
}

// Job with match percentage for display
export interface JobWithMatch extends AnyJob {
  matchPercentage: number;
}

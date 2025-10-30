-- Migration: Modify applications table to handle both jobs and internships
-- This approach is simpler than creating a separate table

-- First, add the job_category field
ALTER TABLE public.applications 
ADD COLUMN IF NOT EXISTS job_category TEXT DEFAULT 'jobs' CHECK (job_category IN ('jobs', 'internship', 'remote', 'startup_ai', 'govt_research'));

-- Add skill_match_percentage if it doesn't exist
ALTER TABLE public.applications 
ADD COLUMN IF NOT EXISTS skill_match_percentage INTEGER;

-- Update existing applications to have the default job_category
UPDATE public.applications 
SET job_category = 'jobs' 
WHERE job_category IS NULL;

-- Make job_category NOT NULL after setting defaults
ALTER TABLE public.applications 
ALTER COLUMN job_category SET NOT NULL;

-- Create an index on job_category for better performance
CREATE INDEX IF NOT EXISTS idx_applications_job_category ON public.applications(job_category);

-- Create a composite index for faster lookups
CREATE INDEX IF NOT EXISTS idx_applications_user_job_category ON public.applications(user_id, job_category);


-- Add external_url column to existing tables for direct job applications
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS external_url text;
ALTER TABLE public.internship ADD COLUMN IF NOT EXISTS external_url text;
ALTER TABLE public.remote ADD COLUMN IF NOT EXISTS external_url text;

-- Create startup_ai_jobs table for Startup & AI jobs
CREATE TABLE IF NOT EXISTS public.startup_ai_jobs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  job_type text NOT NULL,
  experience_level text,
  location text,
  salary_min integer,
  salary_max integer,
  salary_type text DEFAULT 'monthly'::text,
  skills_required text[],
  education_required text,
  posted_date timestamp with time zone DEFAULT now(),
  deadline timestamp with time zone,
  is_active boolean DEFAULT true,
  requirements text,
  benefits text,
  position text,
  company text,
  company_id uuid,
  recruiter_id uuid,
  external_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create govt_research_jobs table for Government & Research jobs
CREATE TABLE IF NOT EXISTS public.govt_research_jobs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  job_type text NOT NULL,
  experience_level text,
  location text,
  salary_min integer,
  salary_max integer,
  salary_type text DEFAULT 'monthly'::text,
  skills_required text[],
  education_required text,
  posted_date timestamp with time zone DEFAULT now(),
  deadline timestamp with time zone,
  is_active boolean DEFAULT true,
  requirements text,
  benefits text,
  position text,
  company text,
  company_id uuid,
  recruiter_id uuid,
  external_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- Add foreign key relationships
ALTER TABLE public.startup_ai_jobs 
ADD CONSTRAINT startup_ai_jobs_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES public.companies(id);

ALTER TABLE public.govt_research_jobs 
ADD CONSTRAINT govt_research_jobs_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES public.companies(id);

-- Enable RLS on new tables
ALTER TABLE public.startup_ai_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.govt_research_jobs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for startup_ai_jobs
CREATE POLICY "Enable read access for all users" ON public.startup_ai_jobs
FOR SELECT USING (true);

-- Create RLS policies for govt_research_jobs  
CREATE POLICY "Enable read access for all users" ON public.govt_research_jobs
FOR SELECT USING (true);

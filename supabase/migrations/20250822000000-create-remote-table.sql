-- Create remote jobs table
CREATE TABLE IF NOT EXISTS public.remote (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  job_type TEXT NOT NULL,
  experience_level TEXT,
  location TEXT,
  salary_min INTEGER,
  salary_max INTEGER,
  salary_type TEXT DEFAULT 'monthly',
  skills_required TEXT[],
  education_required TEXT,
  posted_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deadline TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  requirements TEXT,
  benefits TEXT,
  position TEXT,
  company TEXT,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  recruiter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  external_url TEXT,
  is_remote BOOLEAN DEFAULT true,
  timezone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_remote_company_id ON public.remote(company_id);
CREATE INDEX IF NOT EXISTS idx_remote_recruiter_id ON public.remote(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_remote_posted_date ON public.remote(posted_date);
CREATE INDEX IF NOT EXISTS idx_remote_is_active ON public.remote(is_active);
CREATE INDEX IF NOT EXISTS idx_remote_location ON public.remote(location);

-- Enable Row Level Security
ALTER TABLE public.remote ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Anyone can view active remote jobs
CREATE POLICY "Anyone can view active remote jobs"
ON public.remote
FOR SELECT USING (is_active = true);

-- Recruiters can insert their own remote jobs
CREATE POLICY "Recruiters can insert remote jobs"
ON public.remote
FOR INSERT WITH CHECK (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Recruiters can update their own remote jobs
CREATE POLICY "Recruiters can update their remote jobs"
ON public.remote
FOR UPDATE USING (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Recruiters can delete their own remote jobs
CREATE POLICY "Recruiters can delete their remote jobs"
ON public.remote
FOR DELETE USING (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Insert some sample remote jobs
INSERT INTO public.remote (
  title, description, job_type, experience_level, location, 
  salary_min, salary_max, skills_required, education_required,
  company_id, recruiter_id
) VALUES 
(
  'Remote Frontend Developer',
  'Join our team as a remote frontend developer working with React and modern web technologies',
  'Full-time',
  '1-3 years',
  'Remote',
  50000,
  80000,
  ARRAY['React', 'TypeScript', 'CSS', 'JavaScript'],
  'Bachelor''s',
  (SELECT id FROM public.companies LIMIT 1),
  (SELECT id FROM public.profiles WHERE role = 'recruiter' LIMIT 1)
),
(
  'Remote Data Scientist',
  'Work remotely on cutting-edge machine learning projects',
  'Full-time',
  '3-5 years',
  'Remote',
  80000,
  120000,
  ARRAY['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
  'Master''s',
  (SELECT id FROM public.companies LIMIT 1),
  (SELECT id FROM public.profiles WHERE role = 'recruiter' LIMIT 1)
);

-- Create internship table
CREATE TABLE IF NOT EXISTS public.internship (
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
  duration TEXT,
  stipend TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_internship_company_id ON public.internship(company_id);
CREATE INDEX IF NOT EXISTS idx_internship_recruiter_id ON public.internship(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_internship_posted_date ON public.internship(posted_date);
CREATE INDEX IF NOT EXISTS idx_internship_is_active ON public.internship(is_active);
CREATE INDEX IF NOT EXISTS idx_internship_location ON public.internship(location);
CREATE INDEX IF NOT EXISTS idx_internship_job_type ON public.internship(job_type);

-- Enable Row Level Security
ALTER TABLE public.internship ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Anyone can view active internships
CREATE POLICY "Anyone can view active internships"
ON public.internship
FOR SELECT USING (is_active = true);

-- Recruiters can insert their own internships
CREATE POLICY "Recruiters can insert internships"
ON public.internship
FOR INSERT WITH CHECK (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Recruiters can update their own internships
CREATE POLICY "Recruiters can update their internships"
ON public.internship
FOR UPDATE USING (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Recruiters can delete their own internships
CREATE POLICY "Recruiters can delete their internships"
ON public.internship
FOR DELETE USING (
  auth.uid() = recruiter_id AND 
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'recruiter'
  )
);

-- Insert some sample internships
INSERT INTO public.internship (
  title, description, job_type, experience_level, location, 
  salary_min, salary_max, skills_required, education_required,
  company_id, recruiter_id, duration, stipend
) VALUES 
(
  'Software Engineering Intern',
  'Join our team as a software engineering intern working on real-world projects',
  'Internship',
  'Fresher',
  'Bangalore',
  15000,
  25000,
  ARRAY['Python', 'JavaScript', 'SQL', 'Git'],
  'Bachelor''s',
  (SELECT id FROM public.companies LIMIT 1),
  (SELECT id FROM public.profiles WHERE role = 'recruiter' LIMIT 1),
  '6 months',
  '₹15,000 - ₹25,000 per month'
),
(
  'Data Science Intern',
  'Work on exciting data science projects and learn from industry experts',
  'Internship',
  'Fresher',
  'Mumbai',
  20000,
  30000,
  ARRAY['Python', 'Machine Learning', 'SQL', 'Statistics'],
  'Bachelor''s',
  (SELECT id FROM public.companies LIMIT 1),
  (SELECT id FROM public.profiles WHERE role = 'recruiter' LIMIT 1),
  '3 months',
  '₹20,000 - ₹30,000 per month'
),
(
  'Frontend Development Intern',
  'Build modern web applications using React and modern web technologies',
  'Internship',
  'Fresher',
  'Remote',
  18000,
  28000,
  ARRAY['React', 'JavaScript', 'CSS', 'HTML'],
  'Bachelor''s',
  (SELECT id FROM public.companies LIMIT 1),
  (SELECT id FROM public.profiles WHERE role = 'recruiter' LIMIT 1),
  '4 months',
  '₹18,000 - ₹28,000 per month'
);

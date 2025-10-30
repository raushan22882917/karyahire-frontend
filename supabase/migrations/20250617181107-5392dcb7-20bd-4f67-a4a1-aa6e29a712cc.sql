-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'candidate',
  company_name TEXT,
  company_website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create companies table
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website TEXT,
  location TEXT,
  company_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create jobs table
CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  client_name TEXT,
  budget_min INTEGER,
  budget_max INTEGER,
  project_type TEXT,
  skills_required TEXT[],
  difficulty_level TEXT,
  duration TEXT,
  posted_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deadline TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create applications table
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  cover_letter TEXT,
  status TEXT DEFAULT 'pending',
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Companies policies (public read)
CREATE POLICY "Anyone can view companies" ON public.companies FOR SELECT USING (true);

-- Jobs policies (public read)
CREATE POLICY "Anyone can view active jobs" ON public.jobs FOR SELECT USING (is_active = true);

-- Projects policies (public read)
CREATE POLICY "Anyone can view active projects" ON public.projects FOR SELECT USING (is_active = true);

-- Applications policies
CREATE POLICY "Users can view own applications" ON public.applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own applications" ON public.applications FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create trigger for profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, company_name, company_website)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'role',
    NEW.raw_user_meta_data->>'company_name',
    NEW.raw_user_meta_data->>'company_website'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample companies
INSERT INTO public.companies (name, description, logo_url, location, company_type) VALUES
('TechCorp Solutions', 'Leading technology solutions provider', '/placeholder.svg', 'Bangalore', 'Technology'),
('StartupXYZ', 'Innovative fintech startup', '/placeholder.svg', 'Mumbai', 'Startup'),
('DataInsights Inc', 'Data analytics and AI company', '/placeholder.svg', 'Hyderabad', 'Technology'),
('Creative Agency', 'Digital marketing and design agency', '/placeholder.svg', 'Delhi', 'Marketing'),
('EduTech Pro', 'Educational technology platform', '/placeholder.svg', 'Pune', 'EdTech');

-- Insert sample jobs
INSERT INTO public.jobs (company_id, title, description, job_type, experience_level, location, salary_min, salary_max, skills_required, education_required) VALUES
((SELECT id FROM public.companies WHERE name = 'TechCorp Solutions'), 'Frontend Developer', 'Build responsive web applications using React.js', 'Full-time', '1-3 years', 'Bangalore', 40000, 60000, ARRAY['React', 'JavaScript', 'CSS'], 'Bachelor''s'),
((SELECT id FROM public.companies WHERE name = 'StartupXYZ'), 'Backend Developer Intern', 'Work on scalable backend systems', 'Internship', 'Fresher', 'Remote', 15000, 25000, ARRAY['Node.js', 'Python', 'MongoDB'], 'Bachelor''s'),
((SELECT id FROM public.companies WHERE name = 'DataInsights Inc'), 'Data Analyst', 'Analyze complex datasets and create insights', 'Full-time', '0-1 years', 'Hyderabad', 35000, 50000, ARRAY['Python', 'SQL', 'Excel'], 'Bachelor''s'),
((SELECT id FROM public.companies WHERE name = 'Creative Agency'), 'UI/UX Designer', 'Design intuitive user interfaces', 'Part-time', '1-3 years', 'Delhi', 30000, 45000, ARRAY['Figma', 'Adobe XD', 'Photoshop'], 'Bachelor''s'),
((SELECT id FROM public.companies WHERE name = 'EduTech Pro'), 'Full Stack Developer', 'Develop educational platforms end-to-end', 'Full-time', '3-5 years', 'Pune', 60000, 80000, ARRAY['React', 'Node.js', 'PostgreSQL'], 'Bachelor''s');

-- Insert sample projects
INSERT INTO public.projects (title, description, client_name, budget_min, budget_max, project_type, skills_required, difficulty_level, duration) VALUES
('E-commerce Website', 'Build a modern e-commerce platform with payment integration', 'Local Business', 50000, 100000, 'Web Development', ARRAY['React', 'Node.js', 'Stripe'], 'Intermediate', '2-3 months'),
('Mobile App Development', 'Create a food delivery mobile application', 'Restaurant Chain', 80000, 150000, 'Mobile Development', ARRAY['React Native', 'Firebase'], 'Advanced', '3-4 months'),
('Data Analysis Dashboard', 'Build analytics dashboard for sales data', 'Retail Company', 30000, 60000, 'Data Analysis', ARRAY['Python', 'Tableau', 'SQL'], 'Beginner', '1-2 months'),
('Logo and Branding', 'Complete branding package for new startup', 'Tech Startup', 20000, 40000, 'Design', ARRAY['Illustrator', 'Photoshop'], 'Beginner', '2-4 weeks'),
('Content Management System', 'Custom CMS for educational content', 'Online School', 70000, 120000, 'Web Development', ARRAY['PHP', 'MySQL', 'WordPress'], 'Intermediate', '2-3 months');

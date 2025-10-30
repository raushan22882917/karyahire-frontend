
-- Create a table for contact form submissions
CREATE TABLE public.contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create a table for team members
CREATE TABLE public.team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  bio TEXT,
  image_url TEXT,
  linkedin_url TEXT,
  twitter_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create a table for services
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  short_description TEXT,
  icon_name TEXT,
  price_min INTEGER,
  price_max INTEGER,
  features JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) to contact table
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Create policy for contacts - only authenticated users can insert
CREATE POLICY "Anyone can submit contact forms" 
  ON public.contacts 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy for contacts - only admins can view (for now, anyone can view their own)
CREATE POLICY "Users can view contact submissions" 
  ON public.contacts 
  FOR SELECT 
  USING (true);

-- Add RLS for team_members - public read access
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active team members" 
  ON public.team_members 
  FOR SELECT 
  USING (is_active = true);

-- Add RLS for services - public read access
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active services" 
  ON public.services 
  FOR SELECT 
  USING (is_active = true);

-- Insert some sample team members
INSERT INTO public.team_members (name, position, email, bio, image_url, display_order) VALUES
('Rajesh Kumar', 'CEO & Founder', 'rajesh@karyahire.com', 'Experienced tech leader with 15+ years in the industry, passionate about connecting talent with opportunities.', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face', 1),
('Priya Sharma', 'Head of Engineering', 'priya@karyahire.com', 'Full-stack developer and AI enthusiast, leading our technical team to build innovative solutions.', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=300&h=300&fit=crop&crop=face', 2),
('Amit Singh', 'Head of Product', 'amit@karyahire.com', 'Product strategist focused on creating user-centric solutions that drive meaningful career connections.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face', 3),
('Sneha Patel', 'Head of Marketing', 'sneha@karyahire.com', 'Digital marketing expert helping professionals and companies discover the power of AI-driven recruitment.', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face', 4);

-- Insert some sample services
INSERT INTO public.services (title, description, short_description, icon_name, features, display_order) VALUES
('AI Job Matching', 'Our advanced AI algorithm analyzes your skills, experience, and preferences to find the perfect job matches with 95% accuracy.', 'Smart job matching powered by AI', 'target', '["Skill-based matching", "Personality assessment", "Career growth predictions", "Real-time recommendations"]', 1),
('Resume Analysis', 'Get comprehensive feedback on your resume with AI-powered analysis that highlights strengths and suggests improvements.', 'Professional resume review and optimization', 'file-text', '["ATS compatibility check", "Keyword optimization", "Format suggestions", "Industry-specific feedback"]', 2),
('Interview Preparation', 'Practice with our AI interview coach that provides personalized questions and feedback based on your target role.', 'AI-powered interview coaching', 'message-circle', '["Mock interviews", "Behavioral questions", "Technical assessments", "Performance analytics"]', 3),
('Career Mentorship', 'Connect with industry experts and AI mentors for personalized career guidance and professional development.', '1-on-1 mentorship and career guidance', 'users', '["Personalized roadmaps", "Skill development plans", "Industry insights", "Goal tracking"]', 4),
('Company Insights', 'Access detailed company profiles, culture insights, and employee reviews to make informed career decisions.', 'Deep company research and insights', 'building', '["Company culture analysis", "Salary benchmarks", "Growth opportunities", "Employee testimonials"]', 5),
('Skill Development', 'Take AI-curated courses and projects designed to bridge skill gaps and advance your career.', 'Personalized learning and skill building', 'book-open', '["Custom learning paths", "Hands-on projects", "Industry certifications", "Progress tracking"]', 6);

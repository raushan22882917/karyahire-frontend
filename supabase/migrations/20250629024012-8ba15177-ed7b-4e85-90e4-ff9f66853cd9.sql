
-- Create table for storing recruiter test questions
CREATE TABLE public.recruiter_test_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recruiter_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  test_type TEXT NOT NULL CHECK (test_type IN ('aptitude', 'mcq', 'technical')),
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  max_attempts INTEGER NOT NULL DEFAULT 1,
  passing_score INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security
ALTER TABLE public.recruiter_test_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for recruiters to manage their own test questions
CREATE POLICY "Recruiters can view their own test questions" 
  ON public.recruiter_test_questions 
  FOR SELECT 
  USING (recruiter_id = auth.uid());

CREATE POLICY "Recruiters can create their own test questions" 
  ON public.recruiter_test_questions 
  FOR INSERT 
  WITH CHECK (recruiter_id = auth.uid());

CREATE POLICY "Recruiters can update their own test questions" 
  ON public.recruiter_test_questions 
  FOR UPDATE 
  USING (recruiter_id = auth.uid());

CREATE POLICY "Recruiters can delete their own test questions" 
  ON public.recruiter_test_questions 
  FOR DELETE 
  USING (recruiter_id = auth.uid());

-- Create an index for better performance
CREATE INDEX idx_recruiter_test_questions_recruiter_id ON public.recruiter_test_questions(recruiter_id);
CREATE INDEX idx_recruiter_test_questions_test_type ON public.recruiter_test_questions(test_type);

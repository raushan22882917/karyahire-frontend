
-- Create table for test attempts by candidates
CREATE TABLE public.test_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  test_id UUID NOT NULL REFERENCES public.recruiter_test_questions(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  score NUMERIC(5,2),
  total_points INTEGER,
  earned_points INTEGER,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  time_taken_minutes INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for individual question answers
CREATE TABLE public.test_answers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  attempt_id UUID NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  question_index INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  candidate_answer TEXT,
  correct_answer TEXT NOT NULL,
  is_correct BOOLEAN,
  points_earned INTEGER DEFAULT 0,
  points_possible INTEGER DEFAULT 1,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_answers ENABLE ROW LEVEL SECURITY;

-- Policies for test_attempts
CREATE POLICY "Candidates can view their own test attempts" 
  ON public.test_attempts 
  FOR SELECT 
  USING (candidate_id = auth.uid());

CREATE POLICY "Candidates can create their own test attempts" 
  ON public.test_attempts 
  FOR INSERT 
  WITH CHECK (candidate_id = auth.uid());

CREATE POLICY "Candidates can update their own test attempts" 
  ON public.test_attempts 
  FOR UPDATE 
  USING (candidate_id = auth.uid());

CREATE POLICY "Recruiters can view attempts for their tests" 
  ON public.test_attempts 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.recruiter_test_questions 
      WHERE id = test_attempts.test_id 
      AND recruiter_id = auth.uid()
    )
  );

-- Policies for test_answers
CREATE POLICY "Candidates can view their own test answers" 
  ON public.test_answers 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.test_attempts 
      WHERE id = test_answers.attempt_id 
      AND candidate_id = auth.uid()
    )
  );

CREATE POLICY "Candidates can create their own test answers" 
  ON public.test_answers 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.test_attempts 
      WHERE id = test_answers.attempt_id 
      AND candidate_id = auth.uid()
    )
  );

CREATE POLICY "Recruiters can view answers for their tests" 
  ON public.test_answers 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.test_attempts ta
      JOIN public.recruiter_test_questions rtq ON ta.test_id = rtq.id
      WHERE ta.id = test_answers.attempt_id 
      AND rtq.recruiter_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX idx_test_attempts_test_id ON public.test_attempts(test_id);
CREATE INDEX idx_test_attempts_candidate_id ON public.test_attempts(candidate_id);
CREATE INDEX idx_test_answers_attempt_id ON public.test_answers(attempt_id);

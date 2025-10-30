-- Migration: Create bulk resume analysis tables
-- This migration creates tables for managing bulk resume analysis sessions

-- Create bulk_analysis_sessions table
CREATE TABLE IF NOT EXISTS public.bulk_analysis_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  recruiter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_description text NOT NULL,
  job_title text,
  company_name text,
  session_name text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  total_resumes integer DEFAULT 0,
  processed_resumes integer DEFAULT 0,
  failed_resumes integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  completed_at timestamp with time zone,
  CONSTRAINT bulk_analysis_sessions_pkey PRIMARY KEY (id)
);

-- Create bulk_analysis_candidates table
CREATE TABLE IF NOT EXISTS public.bulk_analysis_candidates (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.bulk_analysis_sessions(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_size integer,
  file_type text,
  candidate_email text,
  candidate_name text,
  analysis_status text NOT NULL DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'processing', 'completed', 'failed')),
  analysis_data jsonb,
  match_score numeric(5,2),
  ranking integer,
  strengths text[],
  weaknesses text[],
  recommendations text,
  error_message text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  completed_at timestamp with time zone,
  CONSTRAINT bulk_analysis_candidates_pkey PRIMARY KEY (id)
);

-- Create indexes for bulk_analysis_sessions
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_sessions_recruiter_id ON public.bulk_analysis_sessions USING btree (recruiter_id);
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_sessions_status ON public.bulk_analysis_sessions USING btree (status);
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_sessions_created_at ON public.bulk_analysis_sessions USING btree (created_at);

-- Create indexes for bulk_analysis_candidates
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_candidates_session_id ON public.bulk_analysis_candidates USING btree (session_id);
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_candidates_analysis_status ON public.bulk_analysis_candidates USING btree (analysis_status);
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_candidates_match_score ON public.bulk_analysis_candidates USING btree (match_score DESC);
CREATE INDEX IF NOT EXISTS idx_bulk_analysis_candidates_ranking ON public.bulk_analysis_candidates USING btree (ranking);

-- Enable Row Level Security
ALTER TABLE public.bulk_analysis_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_analysis_candidates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for bulk_analysis_sessions
CREATE POLICY "Recruiters can view their own bulk analysis sessions"
  ON public.bulk_analysis_sessions
  FOR SELECT
  USING (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can insert their own bulk analysis sessions"
  ON public.bulk_analysis_sessions
  FOR INSERT
  WITH CHECK (
    auth.uid() = recruiter_id AND 
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'recruiter'
    )
  );

CREATE POLICY "Recruiters can update their own bulk analysis sessions"
  ON public.bulk_analysis_sessions
  FOR UPDATE
  USING (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can delete their own bulk analysis sessions"
  ON public.bulk_analysis_sessions
  FOR DELETE
  USING (auth.uid() = recruiter_id);

-- Create RLS policies for bulk_analysis_candidates
CREATE POLICY "Recruiters can view candidates from their sessions"
  ON public.bulk_analysis_candidates
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bulk_analysis_sessions 
      WHERE id = session_id AND recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Recruiters can insert candidates to their sessions"
  ON public.bulk_analysis_candidates
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bulk_analysis_sessions 
      WHERE id = session_id AND recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Recruiters can update candidates from their sessions"
  ON public.bulk_analysis_candidates
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.bulk_analysis_sessions 
      WHERE id = session_id AND recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Recruiters can delete candidates from their sessions"
  ON public.bulk_analysis_candidates
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.bulk_analysis_sessions 
      WHERE id = session_id AND recruiter_id = auth.uid()
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER update_bulk_analysis_sessions_updated_at 
  BEFORE UPDATE ON public.bulk_analysis_sessions 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bulk_analysis_candidates_updated_at 
  BEFORE UPDATE ON public.bulk_analysis_candidates 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Migration: Create remote_applications table
-- This table stores remote job applications separately from regular job applications

-- Create remote applications table
CREATE TABLE IF NOT EXISTS public.remote_applications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  remote_id uuid NOT NULL,
  user_id uuid NOT NULL,
  cover_letter text NULL,
  resume_url text NULL,
  skill_match_percentage numeric(5, 2) NULL,
  status text NULL DEFAULT 'pending'::text,
  applied_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  notes text NULL,
  recruiter_feedback text NULL,
  CONSTRAINT remote_applications_pkey PRIMARY KEY (id),
  CONSTRAINT remote_applications_remote_id_fkey FOREIGN KEY (remote_id) REFERENCES remote (id) ON DELETE CASCADE,
  CONSTRAINT remote_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE,
  CONSTRAINT remote_applications_status_check CHECK (
    (
      status = any (
        array[
          'pending'::text,
          'reviewed'::text,
          'shortlisted'::text,
          'rejected'::text,
          'accepted'::text
        ]
      )
    )
  )
) TABLESPACE pg_default;

-- Create indexes for remote applications
CREATE INDEX IF NOT EXISTS idx_remote_applications_remote_id ON public.remote_applications USING btree (remote_id) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_remote_applications_user_id ON public.remote_applications USING btree (user_id) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_remote_applications_status ON public.remote_applications USING btree (status) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_remote_applications_applied_at ON public.remote_applications USING btree (applied_at) TABLESPACE pg_default;

-- Create trigger for remote applications
CREATE TRIGGER update_remote_applications_updated_at BEFORE
UPDATE ON remote_applications FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS on remote applications
ALTER TABLE public.remote_applications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for remote applications
CREATE POLICY "Users can view own remote applications" 
ON public.remote_applications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own remote applications" 
ON public.remote_applications 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Recruiters can view applications for their remote jobs" 
ON public.remote_applications 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.remote 
    WHERE remote.id = remote_applications.remote_id 
    AND remote.recruiter_id = auth.uid()
  )
);

-- Grant permissions
GRANT SELECT, INSERT ON public.remote_applications TO authenticated;

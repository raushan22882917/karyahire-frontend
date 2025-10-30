-- Migration: Create internship_applications table
-- This table stores internship applications separately from regular job applications

-- Create internship applications table
CREATE TABLE IF NOT EXISTS public.internship_applications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  internship_id uuid NOT NULL,
  user_id uuid NOT NULL,
  cover_letter text NULL,
  resume_url text NULL,
  skill_match_percentage numeric(5, 2) NULL,
  status text NULL DEFAULT 'pending'::text,
  applied_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  notes text NULL,
  recruiter_feedback text NULL,
  CONSTRAINT internship_applications_pkey PRIMARY KEY (id),
  CONSTRAINT internship_applications_internship_id_fkey FOREIGN KEY (internship_id) REFERENCES internship (id) ON DELETE CASCADE,
  CONSTRAINT internship_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE,
  CONSTRAINT internship_applications_status_check CHECK (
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

-- Create indexes for internship applications
CREATE INDEX IF NOT EXISTS idx_internship_applications_internship_id ON public.internship_applications USING btree (internship_id) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_internship_applications_user_id ON public.internship_applications USING btree (user_id) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_internship_applications_status ON public.internship_applications USING btree (status) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_internship_applications_applied_at ON public.internship_applications USING btree (applied_at) TABLESPACE pg_default;

-- Create trigger for internship applications
CREATE TRIGGER update_internship_applications_updated_at BEFORE
UPDATE ON internship_applications FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS on internship applications
ALTER TABLE public.internship_applications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for internship applications
CREATE POLICY "Users can view own internship applications" 
ON public.internship_applications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own internship applications" 
ON public.internship_applications 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Recruiters can view applications for their internships" 
ON public.internship_applications 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.internship 
    WHERE internship.id = internship_applications.internship_id 
    AND internship.recruiter_id = auth.uid()
  )
);

-- Grant permissions
GRANT SELECT, INSERT ON public.internship_applications TO authenticated;

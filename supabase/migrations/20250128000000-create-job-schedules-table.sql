-- Create job_schedules table for storing interview schedules and job-related scheduling
CREATE TABLE public.job_schedules (
  id uuid not null default gen_random_uuid (),
  job_id uuid not null,
  scheduled_date date not null,
  scheduled_time time without time zone not null,
  schedule_type text null default 'interview'::text,
  notes text null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint job_schedules_pkey primary key (id),
  constraint job_schedules_job_id_fkey foreign KEY (job_id) references jobs (id) on delete CASCADE,
  constraint job_schedules_schedule_type_check check (
    (
      schedule_type = any (
        array[
          'interview'::text,
          'assessment'::text,
          'ai_analysis'::text,
          'applicant_review'::text,
          'meeting'::text,
          'deadline'::text
        ]
      )
    )
  )
) TABLESPACE pg_default;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_job_schedules_job_id ON public.job_schedules USING btree (job_id) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_job_schedules_date ON public.job_schedules USING btree (scheduled_date) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_job_schedules_type ON public.job_schedules USING btree (schedule_type) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_job_schedules_job_type ON public.job_schedules USING btree (job_id, schedule_type) TABLESPACE pg_default;

-- Enable RLS
ALTER TABLE public.job_schedules ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view job schedules for their own jobs" ON public.job_schedules
  FOR SELECT USING (
    job_id IN (
      SELECT id FROM jobs WHERE recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert job schedules for their own jobs" ON public.job_schedules
  FOR INSERT WITH CHECK (
    job_id IN (
      SELECT id FROM jobs WHERE recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Users can update job schedules for their own jobs" ON public.job_schedules
  FOR UPDATE USING (
    job_id IN (
      SELECT id FROM jobs WHERE recruiter_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete job schedules for their own jobs" ON public.job_schedules
  FOR DELETE USING (
    job_id IN (
      SELECT id FROM jobs WHERE recruiter_id = auth.uid()
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_job_schedules_updated_at 
  BEFORE UPDATE ON public.job_schedules 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

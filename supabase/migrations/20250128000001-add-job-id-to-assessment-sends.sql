-- Add job_id column to assessment_sends table
ALTER TABLE public.assessment_sends 
ADD COLUMN IF NOT EXISTS job_id uuid REFERENCES public.jobs(id) ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_assessment_sends_job_id ON public.assessment_sends(job_id);

-- Update existing records to have a default job_id if needed
-- This is a placeholder - you may need to populate this based on your business logic
-- UPDATE public.assessment_sends SET job_id = (SELECT id FROM public.jobs LIMIT 1) WHERE job_id IS NULL;

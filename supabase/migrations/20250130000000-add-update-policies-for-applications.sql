-- Migration: Add UPDATE policies for internship and remote applications tables
-- This allows recruiters to update the status of applications for their job postings

-- Add UPDATE policy for internship applications
CREATE POLICY "Recruiters can update applications for their internships" 
ON public.internship_applications 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.internship 
    WHERE internship.id = internship_applications.internship_id 
    AND internship.recruiter_id = auth.uid()
  )
);

-- Add UPDATE policy for remote applications
CREATE POLICY "Recruiters can update applications for their remote jobs" 
ON public.remote_applications 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.remote 
    WHERE remote.id = remote_applications.remote_id 
    AND remote.recruiter_id = auth.uid()
  )
);

-- Add UPDATE policy for regular job applications
CREATE POLICY "Recruiters can update applications for their jobs" 
ON public.applications 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE jobs.id = applications.job_id 
    AND jobs.recruiter_id = auth.uid()
  )
);

-- Grant UPDATE permissions to authenticated users
GRANT UPDATE ON public.internship_applications TO authenticated;
GRANT UPDATE ON public.remote_applications TO authenticated;
GRANT UPDATE ON public.applications TO authenticated;

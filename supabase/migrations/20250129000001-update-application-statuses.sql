-- Migration: Update application statuses to use consistent values
-- This migration updates all application tables to use the same status values

-- Update applications table statuses
UPDATE public.applications 
SET status = 'shortlisted' 
WHERE status = 'interview';

UPDATE public.applications 
SET status = 'accepted' 
WHERE status = 'hired';

-- Update internship_applications table statuses (if they exist)
UPDATE public.internship_applications 
SET status = 'shortlisted' 
WHERE status = 'interview';

UPDATE public.internship_applications 
SET status = 'accepted' 
WHERE status = 'hired';

-- Update remote_applications table statuses (if they exist)
UPDATE public.remote_applications 
SET status = 'shortlisted' 
WHERE status = 'interview';

UPDATE public.remote_applications 
SET status = 'accepted' 
WHERE status = 'hired';

-- Add comments to document the status values
COMMENT ON COLUMN public.applications.status IS 'Status values: pending, reviewed, shortlisted, accepted, rejected';
COMMENT ON COLUMN public.internship_applications.status IS 'Status values: pending, reviewed, shortlisted, accepted, rejected';
COMMENT ON COLUMN public.remote_applications.status IS 'Status values: pending, reviewed, shortlisted, accepted, rejected';

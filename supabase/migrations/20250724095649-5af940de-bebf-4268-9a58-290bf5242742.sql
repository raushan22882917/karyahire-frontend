-- Enable RLS on tables that don't have it enabled
ALTER TABLE public.application_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remote ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiter_candidate_messages ENABLE ROW LEVEL SECURITY;

-- Add basic RLS policies for these tables
-- Resume analyses - users can view their own
CREATE POLICY "Users can view own resume analyses" 
ON public.resume_analyses 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resume analyses" 
ON public.resume_analyses 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Internship - anyone can view active internships
CREATE POLICY "Anyone can view active internships" 
ON public.internship 
FOR SELECT 
USING (is_active = true);

-- Remote jobs - anyone can view active remote jobs
CREATE POLICY "Anyone can view active remote jobs" 
ON public.remote 
FOR SELECT 
USING (is_active = true);

-- Assessment sends - users can view their own
CREATE POLICY "Users can view own assessment sends" 
ON public.assessment_sends 
FOR SELECT 
USING (auth.uid() = user_id);

-- Application messages - users can view messages for their applications
CREATE POLICY "Users can view application messages" 
ON public.application_messages 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.applications 
  WHERE applications.id = application_messages.application_id 
  AND applications.user_id = auth.uid()
));
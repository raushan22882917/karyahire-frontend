-- Fix foreign key constraint for company_questions.user_id to profiles.id
-- This will allow proper joins between company_questions and profiles tables

-- Add foreign key constraint
ALTER TABLE public.company_questions 
ADD CONSTRAINT fk_company_questions_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Create index for better join performance
CREATE INDEX IF NOT EXISTS idx_company_questions_user_id_profiles 
ON public.company_questions(user_id);

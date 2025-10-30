-- Create table for company interview questions
CREATE TABLE public.company_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  company_name TEXT NOT NULL,
  position TEXT NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'technical', -- technical, behavioral, hr, etc.
  difficulty_level TEXT NOT NULL DEFAULT 'medium', -- easy, medium, hard
  interview_round TEXT, -- first_round, technical_round, hr_round, etc.
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.company_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for company questions
CREATE POLICY "Users can view all company questions" 
ON public.company_questions 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own company questions" 
ON public.company_questions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own company questions" 
ON public.company_questions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own company questions" 
ON public.company_questions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_company_questions_updated_at
BEFORE UPDATE ON public.company_questions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_company_questions_user_id ON public.company_questions(user_id);
CREATE INDEX idx_company_questions_company_name ON public.company_questions(company_name);
CREATE INDEX idx_company_questions_created_at ON public.company_questions(created_at DESC);
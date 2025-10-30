-- Add file fields to company_questions table
ALTER TABLE public.company_questions 
ADD COLUMN file_url TEXT,
ADD COLUMN file_name TEXT,
ADD COLUMN file_size BIGINT,
ADD COLUMN file_type TEXT;

-- Create storage bucket for company question files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('company-question-files', 'company-question-files', true);

-- Create storage policies for company question files
CREATE POLICY "Users can view company question files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'company-question-files');

CREATE POLICY "Users can upload their own company question files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'company-question-files' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own company question files" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'company-question-files' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own company question files" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'company-question-files' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);
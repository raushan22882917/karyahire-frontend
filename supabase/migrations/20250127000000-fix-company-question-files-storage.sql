-- Fix company question files storage bucket configuration
-- Make the bucket public for proper file access

-- Update the storage bucket to be public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'company-question-files';

-- Ensure proper storage policies exist
DO $$ 
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can view company question files" ON storage.objects;
    DROP POLICY IF EXISTS "Users can upload their own company question files" ON storage.objects;
    DROP POLICY IF EXISTS "Users can update their own company question files" ON storage.objects;
    DROP POLICY IF EXISTS "Users can delete their own company question files" ON storage.objects;
    
    -- Create new policies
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
END $$;

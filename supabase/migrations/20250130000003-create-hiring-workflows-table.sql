-- Create hiring_workflows table
CREATE TABLE IF NOT EXISTS hiring_workflows (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    recruiter_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
    steps JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_hiring_workflows_recruiter_id ON hiring_workflows(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_hiring_workflows_job_id ON hiring_workflows(job_id);
CREATE INDEX IF NOT EXISTS idx_hiring_workflows_status ON hiring_workflows(status);

-- Enable RLS
ALTER TABLE hiring_workflows ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own workflows" ON hiring_workflows
    FOR SELECT USING (auth.uid() = recruiter_id);

CREATE POLICY "Users can insert their own workflows" ON hiring_workflows
    FOR INSERT WITH CHECK (auth.uid() = recruiter_id);

CREATE POLICY "Users can update their own workflows" ON hiring_workflows
    FOR UPDATE USING (auth.uid() = recruiter_id);

CREATE POLICY "Users can delete their own workflows" ON hiring_workflows
    FOR DELETE USING (auth.uid() = recruiter_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_hiring_workflows_updated_at 
    BEFORE UPDATE ON hiring_workflows 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

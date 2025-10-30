-- Create organization_connections table
CREATE TABLE IF NOT EXISTS organization_connections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    query TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    response TEXT,
    responded_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_organization_connections_status ON organization_connections(status);
CREATE INDEX IF NOT EXISTS idx_organization_connections_created_at ON organization_connections(created_at);
CREATE INDEX IF NOT EXISTS idx_organization_connections_user_id ON organization_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_organization_connections_assigned_to ON organization_connections(assigned_to);

-- Enable RLS (Row Level Security)
ALTER TABLE organization_connections ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Users can insert their own connections
CREATE POLICY "Users can insert their own connections" ON organization_connections
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can view their own connections
CREATE POLICY "Users can view their own connections" ON organization_connections
    FOR SELECT USING (auth.uid() = user_id);

-- Recruiters/Admins can view all connections
CREATE POLICY "Recruiters can view all connections" ON organization_connections
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role IN ('recruiter', 'admin')
        )
    );

-- Recruiters/Admins can update connections
CREATE POLICY "Recruiters can update connections" ON organization_connections
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role IN ('recruiter', 'admin')
        )
    );

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_organization_connections_updated_at 
    BEFORE UPDATE ON organization_connections 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

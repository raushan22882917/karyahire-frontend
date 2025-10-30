-- Create learning_resources table
CREATE TABLE IF NOT EXISTS learning_resources (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    url TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('coding', 'behavioral', 'technical', 'system-design', 'data-structures', 'algorithms', 'resume', 'mock-interview')),
    type TEXT NOT NULL CHECK (type IN ('article', 'video', 'course', 'practice', 'book', 'tool')),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    duration TEXT,
    rating DECIMAL(3,2) DEFAULT 0,
    is_free BOOLEAN DEFAULT true,
    tags TEXT[] DEFAULT '{}',
    author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    likes_count INTEGER DEFAULT 0,
    bookmarks_count INTEGER DEFAULT 0
);

-- Create resource_likes table
CREATE TABLE IF NOT EXISTS resource_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    resource_id UUID REFERENCES learning_resources(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(resource_id, user_id)
);

-- Create resource_bookmarks table
CREATE TABLE IF NOT EXISTS resource_bookmarks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    resource_id UUID REFERENCES learning_resources(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(resource_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_learning_resources_category ON learning_resources(category);
CREATE INDEX IF NOT EXISTS idx_learning_resources_type ON learning_resources(type);
CREATE INDEX IF NOT EXISTS idx_learning_resources_difficulty ON learning_resources(difficulty);
CREATE INDEX IF NOT EXISTS idx_learning_resources_is_free ON learning_resources(is_free);
CREATE INDEX IF NOT EXISTS idx_learning_resources_created_at ON learning_resources(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_resources_author_id ON learning_resources(author_id);

-- Create indexes for likes and bookmarks
CREATE INDEX IF NOT EXISTS idx_resource_likes_resource_id ON resource_likes(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_likes_user_id ON resource_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_bookmarks_resource_id ON resource_bookmarks(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_bookmarks_user_id ON resource_bookmarks(user_id);

-- Create function to update likes count
CREATE OR REPLACE FUNCTION update_resource_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE learning_resources 
        SET likes_count = likes_count + 1 
        WHERE id = NEW.resource_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE learning_resources 
        SET likes_count = likes_count - 1 
        WHERE id = OLD.resource_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create function to update bookmarks count
CREATE OR REPLACE FUNCTION update_resource_bookmarks_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE learning_resources 
        SET bookmarks_count = bookmarks_count + 1 
        WHERE id = NEW.resource_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE learning_resources 
        SET bookmarks_count = bookmarks_count - 1 
        WHERE id = OLD.resource_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic count updates
CREATE TRIGGER trigger_update_resource_likes_count
    AFTER INSERT OR DELETE ON resource_likes
    FOR EACH ROW EXECUTE FUNCTION update_resource_likes_count();

CREATE TRIGGER trigger_update_resource_bookmarks_count
    AFTER INSERT OR DELETE ON resource_bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_resource_bookmarks_count();

-- Enable Row Level Security
ALTER TABLE learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_bookmarks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for learning_resources
CREATE POLICY "Anyone can view learning resources" ON learning_resources
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert learning resources" ON learning_resources
    FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own learning resources" ON learning_resources
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Authors and admins can delete learning resources" ON learning_resources
    FOR DELETE USING (
        auth.uid() = author_id OR 
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );

-- Create RLS policies for resource_likes
CREATE POLICY "Authenticated users can manage their own likes" ON resource_likes
    FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for resource_bookmarks
CREATE POLICY "Authenticated users can manage their own bookmarks" ON resource_bookmarks
    FOR ALL USING (auth.uid() = user_id);

-- Insert some sample learning resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'LeetCode Practice Problems',
    'Comprehensive collection of coding interview questions with solutions and explanations',
    'https://leetcode.com/problemset/all/',
    'coding',
    'practice',
    'intermediate',
    'Ongoing',
    ARRAY['leetcode', 'coding', 'algorithms', 'data-structures'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'System Design Interview Guide',
    'Complete guide to system design interviews with real-world examples and best practices',
    'https://github.com/donnemartin/system-design-primer',
    'system-design',
    'article',
    'advanced',
    '2 hours',
    ARRAY['system-design', 'architecture', 'scalability'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Behavioral Interview Questions',
    'Common behavioral interview questions and STAR method examples',
    'https://www.indeed.com/career-advice/interviewing/behavioral-interview-questions',
    'behavioral',
    'article',
    'beginner',
    '30 minutes',
    ARRAY['behavioral', 'interview', 'soft-skills'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Cracking the Coding Interview',
    'The classic book for technical interview preparation',
    'https://www.crackingthecodinginterview.com/',
    'coding',
    'book',
    'intermediate',
    '40 hours',
    ARRAY['coding', 'algorithms', 'book', 'interview'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'Mock Interview Platform',
    'Practice coding interviews with real interviewers',
    'https://www.pramp.com/',
    'mock-interview',
    'tool',
    'intermediate',
    '1 hour per session',
    ARRAY['mock-interview', 'practice', 'coding'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

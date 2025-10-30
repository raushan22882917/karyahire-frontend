-- Create fan_facts table
CREATE TABLE IF NOT EXISTS fan_facts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('fact', 'linkedin')),
  linkedin_url TEXT,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  likes_count INTEGER DEFAULT 0
);

-- Create fan_fact_likes table
CREATE TABLE IF NOT EXISTS fan_fact_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fact_id UUID REFERENCES fan_facts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(fact_id, user_id)
);

-- Create function to update likes count
CREATE OR REPLACE FUNCTION update_fan_fact_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE fan_facts 
    SET likes_count = likes_count + 1 
    WHERE id = NEW.fact_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE fan_facts 
    SET likes_count = likes_count - 1 
    WHERE id = OLD.fact_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for likes count
CREATE TRIGGER fan_fact_likes_insert_trigger
  AFTER INSERT ON fan_fact_likes
  FOR EACH ROW EXECUTE FUNCTION update_fan_fact_likes_count();

CREATE TRIGGER fan_fact_likes_delete_trigger
  AFTER DELETE ON fan_fact_likes
  FOR EACH ROW EXECUTE FUNCTION update_fan_fact_likes_count();

-- Enable RLS
ALTER TABLE fan_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE fan_fact_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for fan_facts
CREATE POLICY "Anyone can view fan facts" ON fan_facts
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert fan facts" ON fan_facts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can update fan facts" ON fan_facts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete fan facts" ON fan_facts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Create policies for fan_fact_likes
CREATE POLICY "Anyone can view likes" ON fan_fact_likes
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage their own likes" ON fan_fact_likes
  FOR ALL USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_fan_facts_type ON fan_facts(type);
CREATE INDEX IF NOT EXISTS idx_fan_facts_created_at ON fan_facts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fan_fact_likes_fact_id ON fan_fact_likes(fact_id);
CREATE INDEX IF NOT EXISTS idx_fan_fact_likes_user_id ON fan_fact_likes(user_id);

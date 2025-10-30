-- Insert 10 dummy fan facts with proof images and videos
-- First, let's add image_url and video_url columns to the fan_facts table
ALTER TABLE fan_facts ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE fan_facts ADD COLUMN IF NOT EXISTS video_url TEXT;

-- Insert dummy fan facts
INSERT INTO fan_facts (title, content, type, linkedin_url, image_url, video_url, author_id) VALUES
(
  'The First Computer Bug Was Actually a Bug!',
  'In 1947, computer scientist Grace Hopper found the first computer bug - a real moth trapped in a Harvard Mark II computer! The term "debugging" comes from literally removing bugs from computers.',
  'fact',
  NULL,
  'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'LinkedIn Post: Remote Work Productivity Tips',
  'After 2 years of remote work, here are my top 5 productivity tips: 1) Create a dedicated workspace 2) Use time-blocking 3) Take regular breaks 4) Communicate clearly 5) Set boundaries. What are your favorite remote work strategies?',
  'linkedin',
  'https://linkedin.com/posts/example-1',
  'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=500&h=300&fit=crop',
  NULL,
  (SELECT id FROM profiles LIMIT 1)
),
(
  'The Internet Weighs About 50 Grams',
  'Scientists calculated that all the electrons in motion that make up the internet weigh about 50 grams - roughly the weight of a strawberry! This includes all the data flowing through servers worldwide.',
  'fact',
  NULL,
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'LinkedIn Post: AI Revolution in Hiring',
  'The future of hiring is here! AI is transforming recruitment by: ✅ Reducing bias in candidate screening ✅ Speeding up resume analysis ✅ Matching skills to job requirements ✅ Predicting job success. Companies using AI hiring tools see 40% faster hiring processes.',
  'linkedin',
  'https://linkedin.com/posts/example-2',
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'Honey Never Spoils',
  'Archaeologists have found edible honey in ancient Egyptian tombs that''s over 3000 years old! Honey''s low moisture content and acidic pH create an environment where bacteria can''t survive.',
  'fact',
  NULL,
  'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=500&h=300&fit=crop',
  NULL,
  (SELECT id FROM profiles LIMIT 1)
),
(
  'LinkedIn Post: Startup Funding Trends 2024',
  '2024 startup funding insights: 🚀 Seed rounds averaging $2.5M (up 15%) 💰 Series A rounds at $12M average 📈 AI startups getting 40% of total funding 💡 Focus shifting to profitability over growth. What trends are you seeing in your industry?',
  'linkedin',
  'https://linkedin.com/posts/example-3',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'Octopuses Have Three Hearts',
  'Octopuses have three hearts: two pump blood to the gills, while the third pumps blood to the rest of the body. When an octopus swims, the heart that delivers blood to the body stops beating, which is why octopuses prefer crawling to swimming.',
  'fact',
  NULL,
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'LinkedIn Post: Mental Health in Tech',
  'Tech industry mental health awareness: 📊 42% of developers report burnout symptoms 🧠 1 in 4 tech workers experience anxiety/depression 💡 Companies with mental health programs see 25% higher productivity 🏢 Remote work reduces stress for 68% of employees. Let''s prioritize mental health!',
  'linkedin',
  'https://linkedin.com/posts/example-4',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
  NULL,
  (SELECT id FROM profiles LIMIT 1)
),
(
  'Bananas Are Berries, But Strawberries Aren''t',
  'Botanically speaking, bananas are berries because they develop from a single ovary and have seeds inside. Strawberries, however, are not berries - they''re "aggregate fruits" because their seeds are on the outside!',
  'fact',
  NULL,
  'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
),
(
  'LinkedIn Post: Future of Work Skills',
  'Essential skills for the future of work: 🤖 AI collaboration and prompt engineering 📊 Data literacy and analytics 🧠 Critical thinking and creativity 🤝 Emotional intelligence and communication 💻 Digital adaptability and continuous learning. Which skills are you developing?',
  'linkedin',
  'https://linkedin.com/posts/example-5',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&h=300&fit=crop',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  (SELECT id FROM profiles LIMIT 1)
);

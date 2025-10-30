-- Insert comprehensive dummy data for learning resources
-- This script adds various types of learning resources across different categories

-- Clear existing data (optional - remove if you want to keep existing data)
-- DELETE FROM resource_bookmarks;
-- DELETE FROM resource_likes;
-- DELETE FROM learning_resources;

-- Insert coding resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'LeetCode Practice Problems',
    'Comprehensive collection of coding interview questions with solutions and explanations. Practice with 2000+ problems covering all major topics.',
    'https://leetcode.com/problemset/all/',
    'coding',
    'practice',
    'intermediate',
    'Ongoing',
    ARRAY['leetcode', 'coding', 'algorithms', 'data-structures', 'interview'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'HackerRank Coding Challenges',
    'Practice coding skills with challenges in multiple programming languages. Great for beginners to advanced developers.',
    'https://www.hackerrank.com/domains',
    'coding',
    'practice',
    'beginner',
    'Ongoing',
    ARRAY['hackerrank', 'coding', 'practice', 'programming'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'CodeSignal Arcade',
    'Fun coding challenges that help improve your problem-solving skills. Perfect for interview preparation.',
    'https://app.codesignal.com/arcade',
    'coding',
    'practice',
    'intermediate',
    'Ongoing',
    ARRAY['codesignal', 'coding', 'arcade', 'challenges'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Cracking the Coding Interview',
    'The definitive guide for technical interviews. Covers algorithms, data structures, and system design.',
    'https://www.crackingthecodinginterview.com/',
    'coding',
    'book',
    'intermediate',
    '40 hours',
    ARRAY['coding', 'algorithms', 'book', 'interview', 'gayle'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'Elements of Programming Interviews',
    'Comprehensive book covering all aspects of technical interviews with detailed solutions.',
    'https://elementsofprogramminginterviews.com/',
    'coding',
    'book',
    'advanced',
    '50 hours',
    ARRAY['programming', 'interviews', 'algorithms', 'book'],
    (SELECT id FROM auth.users LIMIT 1),
    false
);

-- Insert system design resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'System Design Primer',
    'Complete guide to system design interviews with real-world examples, best practices, and scalability patterns.',
    'https://github.com/donnemartin/system-design-primer',
    'system-design',
    'article',
    'advanced',
    '3 hours',
    ARRAY['system-design', 'architecture', 'scalability', 'github'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'High Scalability Blog',
    'Real-world case studies of how companies scale their systems. Learn from actual implementations.',
    'http://highscalability.com/',
    'system-design',
    'article',
    'advanced',
    '2 hours',
    ARRAY['scalability', 'architecture', 'case-studies', 'systems'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'System Design Interview Course',
    'Comprehensive video course covering system design fundamentals, patterns, and interview strategies.',
    'https://www.educative.io/courses/grokking-the-system-design-interview',
    'system-design',
    'course',
    'intermediate',
    '8 hours',
    ARRAY['system-design', 'course', 'video', 'interview'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'Designing Data-Intensive Applications',
    'The definitive guide to building reliable, scalable, and maintainable data systems.',
    'https://dataintensive.net/',
    'system-design',
    'book',
    'advanced',
    '25 hours',
    ARRAY['data-systems', 'architecture', 'book', 'scalability'],
    (SELECT id FROM auth.users LIMIT 1),
    false
);

-- Insert behavioral resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Behavioral Interview Questions Guide',
    'Comprehensive list of common behavioral interview questions with STAR method examples and tips.',
    'https://www.indeed.com/career-advice/interviewing/behavioral-interview-questions',
    'behavioral',
    'article',
    'beginner',
    '30 minutes',
    ARRAY['behavioral', 'interview', 'soft-skills', 'star-method'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'STAR Method Explained',
    'Learn how to structure your behavioral interview answers using the Situation, Task, Action, Result framework.',
    'https://www.themuse.com/advice/star-interview-method',
    'behavioral',
    'article',
    'beginner',
    '15 minutes',
    ARRAY['star-method', 'behavioral', 'interview', 'framework'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Leadership Interview Questions',
    'Common leadership and management interview questions with sample answers and preparation tips.',
    'https://www.glassdoor.com/blog/leadership-interview-questions/',
    'behavioral',
    'article',
    'intermediate',
    '45 minutes',
    ARRAY['leadership', 'management', 'interview', 'questions'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Mock Behavioral Interview Practice',
    'Practice behavioral interviews with AI-powered feedback and personalized coaching.',
    'https://www.interviewbuddy.com/',
    'behavioral',
    'tool',
    'intermediate',
    '1 hour per session',
    ARRAY['mock-interview', 'behavioral', 'practice', 'ai'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert technical resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Technical Interview Handbook',
    'Complete handbook covering technical interview topics including algorithms, data structures, and problem-solving strategies.',
    'https://yangshun.github.io/tech-interview-handbook/',
    'technical',
    'article',
    'intermediate',
    '2 hours',
    ARRAY['technical', 'interview', 'handbook', 'algorithms'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Big O Notation Guide',
    'Comprehensive guide to Big O notation, time complexity, and space complexity analysis.',
    'https://www.bigocheatsheet.com/',
    'technical',
    'article',
    'beginner',
    '1 hour',
    ARRAY['big-o', 'complexity', 'algorithms', 'notation'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Database Design Fundamentals',
    'Learn database design principles, normalization, indexing, and query optimization techniques.',
    'https://www.vertabelo.com/blog/database-design/',
    'technical',
    'article',
    'intermediate',
    '3 hours',
    ARRAY['database', 'design', 'sql', 'normalization'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'API Design Best Practices',
    'Comprehensive guide to designing RESTful APIs with examples and best practices.',
    'https://restfulapi.net/',
    'technical',
    'article',
    'intermediate',
    '2 hours',
    ARRAY['api', 'rest', 'design', 'best-practices'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert data structures resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Data Structures Visualization',
    'Interactive visualizations of common data structures with animations and explanations.',
    'https://visualgo.net/en',
    'data-structures',
    'tool',
    'beginner',
    'Ongoing',
    ARRAY['data-structures', 'visualization', 'interactive', 'learning'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Data Structures and Algorithms Course',
    'Free comprehensive course covering all major data structures and algorithms with implementations.',
    'https://www.coursera.org/learn/data-structures',
    'data-structures',
    'course',
    'intermediate',
    '20 hours',
    ARRAY['data-structures', 'algorithms', 'course', 'coursera'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Introduction to Algorithms',
    'The classic textbook on algorithms and data structures. Essential reading for technical interviews.',
    'https://mitpress.mit.edu/books/introduction-algorithms',
    'data-structures',
    'book',
    'advanced',
    '60 hours',
    ARRAY['algorithms', 'book', 'clrs', 'mit'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'GeeksforGeeks Data Structures',
    'Comprehensive tutorials on data structures with code examples in multiple programming languages.',
    'https://www.geeksforgeeks.org/data-structures/',
    'data-structures',
    'article',
    'beginner',
    'Ongoing',
    ARRAY['data-structures', 'tutorials', 'geeksforgeeks', 'examples'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert algorithms resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Algorithm Visualizer',
    'Interactive platform for visualizing algorithms with step-by-step animations.',
    'https://algorithm-visualizer.org/',
    'algorithms',
    'tool',
    'intermediate',
    'Ongoing',
    ARRAY['algorithms', 'visualization', 'interactive', 'learning'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Competitive Programming Guide',
    'Complete guide to competitive programming with problem-solving strategies and techniques.',
    'https://cp-algorithms.com/',
    'algorithms',
    'article',
    'advanced',
    'Ongoing',
    ARRAY['competitive-programming', 'algorithms', 'problem-solving'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Algorithm Design Manual',
    'Comprehensive book covering algorithm design techniques and problem-solving strategies.',
    'https://www.algorist.com/',
    'algorithms',
    'book',
    'advanced',
    '40 hours',
    ARRAY['algorithms', 'book', 'design', 'problem-solving'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'MIT OpenCourseWare Algorithms',
    'Free MIT course materials on algorithms and data structures with video lectures.',
    'https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-006-introduction-to-algorithms-fall-2011/',
    'algorithms',
    'course',
    'intermediate',
    '15 hours',
    ARRAY['algorithms', 'mit', 'course', 'video'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert resume resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Tech Resume Guide',
    'Complete guide to writing effective technical resumes with examples and templates.',
    'https://www.freecodecamp.org/news/writing-a-killer-software-engineering-resume/',
    'resume',
    'article',
    'beginner',
    '45 minutes',
    ARRAY['resume', 'technical', 'writing', 'tips'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'ATS-Friendly Resume Templates',
    'Resume templates optimized for Applicant Tracking Systems used by tech companies.',
    'https://www.canva.com/resumes/templates/',
    'resume',
    'tool',
    'beginner',
    '30 minutes',
    ARRAY['resume', 'templates', 'ats', 'canva'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'LinkedIn Profile Optimization',
    'Guide to optimizing your LinkedIn profile for tech roles and networking.',
    'https://www.linkedin.com/advice/0/how-can-you-optimize-your-linkedin-profile-tech-roles',
    'resume',
    'article',
    'beginner',
    '30 minutes',
    ARRAY['linkedin', 'profile', 'optimization', 'networking'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Portfolio Website Builder',
    'Free tools to build a professional portfolio website to showcase your projects.',
    'https://pages.github.com/',
    'resume',
    'tool',
    'intermediate',
    '2 hours',
    ARRAY['portfolio', 'website', 'github', 'projects'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert mock interview resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Pramp Mock Interviews',
    'Practice coding interviews with real people. Get feedback and improve your interview skills.',
    'https://www.pramp.com/',
    'mock-interview',
    'tool',
    'intermediate',
    '1 hour per session',
    ARRAY['mock-interview', 'practice', 'coding', 'feedback'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'InterviewBit Mock Interviews',
    'Comprehensive mock interview platform with coding challenges and system design questions.',
    'https://www.interviewbit.com/mock-interview/',
    'mock-interview',
    'tool',
    'intermediate',
    '1 hour per session',
    ARRAY['mock-interview', 'interviewbit', 'coding', 'system-design'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Gainlo Mock Interviews',
    'High-quality mock interviews with experienced engineers from top tech companies.',
    'https://www.gainlo.co/',
    'mock-interview',
    'tool',
    'advanced',
    '1 hour per session',
    ARRAY['mock-interview', 'gainlo', 'experienced', 'engineers'],
    (SELECT id FROM auth.users LIMIT 1),
    false
),
(
    'Interview Preparation Checklist',
    'Comprehensive checklist to prepare for technical interviews covering all aspects.',
    'https://www.interviewkickstart.com/interview-preparation-checklist',
    'mock-interview',
    'article',
    'beginner',
    '20 minutes',
    ARRAY['interview', 'preparation', 'checklist', 'tips'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert some video resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'CS50 Harvard Course',
    'Harvard\'s introduction to computer science course. Excellent foundation for programming and algorithms.',
    'https://www.edx.org/course/introduction-computer-science-harvardx-cs50x',
    'coding',
    'video',
    'beginner',
    '12 weeks',
    ARRAY['cs50', 'harvard', 'programming', 'computer-science'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'System Design Interview Videos',
    'YouTube playlist covering system design interview questions with detailed explanations.',
    'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX',
    'system-design',
    'video',
    'intermediate',
    '10 hours',
    ARRAY['system-design', 'youtube', 'videos', 'interview'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Data Structures Explained',
    'Comprehensive video series explaining data structures with animations and code examples.',
    'https://www.youtube.com/playlist?list=PL2_aWCzGMAwI3W_JlcBbtYTwiQSsOTa6P',
    'data-structures',
    'video',
    'beginner',
    '8 hours',
    ARRAY['data-structures', 'youtube', 'animations', 'explanations'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Algorithm Visualization Videos',
    'High-quality videos explaining complex algorithms with step-by-step visualizations.',
    'https://www.youtube.com/c/BackToBackSWE',
    'algorithms',
    'video',
    'intermediate',
    'Ongoing',
    ARRAY['algorithms', 'youtube', 'visualization', 'explanations'],
    (SELECT id FROM auth.users LIMIT 1),
    true
);

-- Insert some additional practice resources
INSERT INTO learning_resources (title, description, url, category, type, difficulty, duration, tags, author_id, is_free) VALUES
(
    'Codewars Coding Challenges',
    'Fun coding challenges that help improve your problem-solving skills. Great for daily practice.',
    'https://www.codewars.com/',
    'coding',
    'practice',
    'beginner',
    'Ongoing',
    ARRAY['codewars', 'coding', 'challenges', 'practice'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Project Euler',
    'Mathematical programming problems that require both mathematical insight and programming skills.',
    'https://projecteuler.net/',
    'coding',
    'practice',
    'advanced',
    'Ongoing',
    ARRAY['project-euler', 'mathematics', 'programming', 'challenges'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Advent of Code',
    'Annual programming competition with daily challenges. Great for improving problem-solving skills.',
    'https://adventofcode.com/',
    'coding',
    'practice',
    'intermediate',
    'Ongoing',
    ARRAY['advent-of-code', 'programming', 'competition', 'challenges'],
    (SELECT id FROM auth.users LIMIT 1),
    true
),
(
    'Interview Cake Practice Problems',
    'High-quality coding interview problems with detailed explanations and hints.',
    'https://www.interviewcake.com/',
    'coding',
    'practice',
    'intermediate',
    'Ongoing',
    ARRAY['interview-cake', 'coding', 'problems', 'explanations'],
    (SELECT id FROM auth.users LIMIT 1),
    false
);

-- Update the counts to reflect realistic numbers
UPDATE learning_resources SET 
    likes_count = FLOOR(RANDOM() * 50) + 1,
    bookmarks_count = FLOOR(RANDOM() * 20) + 1
WHERE id IS NOT NULL;

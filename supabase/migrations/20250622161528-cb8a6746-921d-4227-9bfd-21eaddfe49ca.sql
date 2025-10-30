
-- Add position column to jobs table
ALTER TABLE public.jobs ADD COLUMN position text;

-- Update the position column with a default value for existing records
UPDATE public.jobs SET position = 'Full Stack Development' WHERE position IS NULL;

-- Insert some dummy data for jobs
INSERT INTO public.jobs (title, description, job_type, position, location, experience_level, salary_min, salary_max, salary_type, skills_required, education_required, posted_date, is_active) VALUES
('Senior Full Stack Developer', 'We are looking for an experienced full stack developer to join our team. You will be responsible for developing and maintaining web applications using modern technologies.', 'full-time', 'Full Stack Development', 'San Francisco, CA', 'senior', 120000, 180000, 'yearly', ARRAY['React', 'Node.js', 'TypeScript', 'PostgreSQL'], 'Bachelor''s degree in Computer Science', now(), true),

('Data Scientist', 'Join our data science team to analyze large datasets and build predictive models. Experience with machine learning and statistical analysis required.', 'full-time', 'Data Science', 'New York, NY', 'mid-level', 100000, 150000, 'yearly', ARRAY['Python', 'R', 'SQL', 'Machine Learning', 'Statistics'], 'Master''s degree in Data Science or related field', now(), true),

('HR Manager', 'Lead our human resources department and oversee recruitment, employee relations, and policy development.', 'full-time', 'Human Resource Management', 'Austin, TX', 'senior', 80000, 120000, 'yearly', ARRAY['Recruitment', 'Employee Relations', 'Policy Development', 'Leadership'], 'Bachelor''s degree in HR or Business', now(), true),

('Digital Marketing Specialist', 'Drive our digital marketing efforts including SEO, social media, and content marketing campaigns.', 'full-time', 'Digital Marketing', 'Los Angeles, CA', 'mid-level', 60000, 90000, 'yearly', ARRAY['SEO', 'Social Media', 'Content Marketing', 'Google Analytics'], 'Bachelor''s degree in Marketing', now(), true),

('EV Systems Engineer', 'Design and develop electric vehicle systems and components. Work on cutting-edge battery and motor technologies.', 'full-time', 'Electric Vehicle', 'Detroit, MI', 'senior', 110000, 160000, 'yearly', ARRAY['Electric Systems', 'Battery Technology', 'Motor Design', 'CAD'], 'Bachelor''s degree in Electrical Engineering', now(), true),

('UI/UX Designer', 'Create intuitive and beautiful user experiences for our web and mobile applications.', 'full-time', 'UI/UX Design', 'Seattle, WA', 'mid-level', 70000, 110000, 'yearly', ARRAY['Figma', 'Adobe Creative Suite', 'User Research', 'Prototyping'], 'Bachelor''s degree in Design or related field', now(), true),

('Product Manager', 'Lead product development from conception to launch. Work closely with engineering and design teams.', 'full-time', 'Product Management', 'Boston, MA', 'senior', 130000, 180000, 'yearly', ARRAY['Product Strategy', 'Agile', 'Analytics', 'Leadership'], 'MBA or Bachelor''s degree with experience', now(), true),

('Financial Analyst', 'Develop financial models and provide analysis to support business decisions and strategic planning.', 'full-time', 'Financial Modelling', 'Chicago, IL', 'entry-level', 65000, 85000, 'yearly', ARRAY['Excel', 'Financial Modeling', 'SQL', 'Python'], 'Bachelor''s degree in Finance or Economics', now(), true),

('Supply Chain Coordinator', 'Manage logistics operations and optimize supply chain processes for maximum efficiency.', 'full-time', 'Supply Chain Logistics', 'Phoenix, AZ', 'mid-level', 55000, 75000, 'yearly', ARRAY['Logistics', 'Inventory Management', 'ERP Systems', 'Analytics'], 'Bachelor''s degree in Supply Chain Management', now(), true),

('Banking Sales Representative', 'Drive sales of banking products and services while building strong customer relationships.', 'full-time', 'Banking Sales', 'Miami, FL', 'entry-level', 45000, 65000, 'yearly', ARRAY['Sales', 'Customer Service', 'Financial Products', 'CRM'], 'Bachelor''s degree in Business or Finance', now(), true),

('QA Engineer', 'Ensure software quality through comprehensive testing strategies and automation frameworks.', 'full-time', 'Software Testing', 'Portland, OR', 'mid-level', 75000, 105000, 'yearly', ARRAY['Selenium', 'Test Automation', 'Java', 'Cypress'], 'Bachelor''s degree in Computer Science', now(), true);

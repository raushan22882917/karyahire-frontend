
-- Create projects_catalog table for storing project details
CREATE TABLE public.projects_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  full_description TEXT,
  category TEXT,
  difficulty_level TEXT,
  duration TEXT,
  price_without_mentor INTEGER NOT NULL,
  price_with_mentor INTEGER NOT NULL,
  skills_required TEXT[],
  image_url TEXT,
  status TEXT DEFAULT 'available',
  rating DECIMAL(2,1) DEFAULT 0,
  reviews_count INTEGER DEFAULT 0,
  features TEXT[],
  architecture JSONB,
  source_code_details JSONB,
  tutorials TEXT[],
  mentor_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create project_bookings table for storing booking information
CREATE TABLE public.project_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects_catalog(id) ON DELETE CASCADE,
  booking_type TEXT NOT NULL CHECK (booking_type IN ('project_only', 'with_mentor')),
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  payment_method TEXT CHECK (payment_method IN ('razorpay', 'paypal')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'cancelled')),
  payment_id TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  paypal_order_id TEXT,
  paypal_payment_id TEXT,
  customer_details JSONB,
  booking_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  payment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.projects_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_bookings ENABLE ROW LEVEL SECURITY;

-- RLS policies for projects_catalog (public read)
CREATE POLICY "Anyone can view projects" ON public.projects_catalog
  FOR SELECT USING (true);

-- RLS policies for project_bookings
CREATE POLICY "Users can view own bookings" ON public.project_bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookings" ON public.project_bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings" ON public.project_bookings
  FOR UPDATE USING (auth.uid() = user_id);

-- Insert sample projects
INSERT INTO public.projects_catalog (
  title, description, full_description, category, difficulty_level, duration,
  price_without_mentor, price_with_mentor, skills_required, image_url,
  features, architecture, source_code_details, tutorials, mentor_details
) VALUES 
(
  'E-commerce Mobile App',
  'Complete e-commerce solution with React Native, Node.js backend, payment integration, and admin dashboard',
  'A comprehensive e-commerce mobile application built with React Native and Node.js. Features include user authentication, product catalog, shopping cart, payment processing with Stripe, order management, push notifications, and a complete admin dashboard for inventory management.',
  'Mobile Development',
  'Advanced',
  '3 months',
  29900,
  49900,
  ARRAY['React Native', 'Node.js', 'MongoDB', 'Stripe', 'Redux', 'Express'],
  '/placeholder.svg',
  ARRAY[
    'User Authentication & Profile Management',
    'Product Catalog with Search & Filters',
    'Shopping Cart & Wishlist',
    'Secure Payment Processing',
    'Order Tracking & History',
    'Push Notifications',
    'Admin Dashboard',
    'Inventory Management',
    'Sales Analytics'
  ],
  '{"frontend": "React Native with Redux for state management", "backend": "Node.js with Express.js framework", "database": "MongoDB with Mongoose ODM", "payment": "Stripe payment integration", "deployment": "AWS EC2 with PM2 for backend, App Store & Play Store for mobile"}'::jsonb,
  '{"frontend": "Full React Native source code with components", "backend": "Complete Node.js API with authentication", "database": "MongoDB schemas and seed data", "documentation": "Comprehensive setup and deployment guide"}'::jsonb,
  ARRAY[
    'Project Setup & Environment Configuration',
    'Building the User Interface Components',
    'Implementing Authentication System',
    'Creating the Shopping Cart Functionality',
    'Integrating Payment Gateway',
    'Setting up Push Notifications',
    'Building the Admin Dashboard',
    'Deployment & Production Setup'
  ],
  '{"name": "Sarah Johnson", "expertise": "Full Stack Mobile Development", "experience": "8+ years", "rating": 4.9, "sessions": 150, "image": "/placeholder.svg"}'::jsonb
),
(
  'AI Dashboard Analytics',
  'Intelligent analytics dashboard with machine learning insights, real-time data visualization, and predictive analytics',
  'An advanced analytics dashboard powered by artificial intelligence and machine learning. Features real-time data processing, predictive analytics, interactive visualizations, automated insights generation, and comprehensive reporting tools.',
  'AI/ML & Analytics',
  'Expert',
  '4 months',
  44900,
  69900,
  ARRAY['Python', 'React', 'TensorFlow', 'D3.js', 'PostgreSQL', 'FastAPI'],
  '/placeholder.svg',
  ARRAY[
    'Real-time Data Processing',
    'Interactive Data Visualizations',
    'Predictive Analytics Models',
    'Automated Insights Generation',
    'Custom Dashboard Builder',
    'Advanced Filtering & Segmentation',
    'Scheduled Reports',
    'API Integration Hub',
    'Multi-tenant Architecture'
  ],
  '{"frontend": "React with D3.js for data visualization", "backend": "Python FastAPI with ML model integration", "database": "PostgreSQL with Redis for caching", "ml": "TensorFlow for predictive models", "deployment": "Docker containers on AWS with auto-scaling"}'::jsonb,
  '{"frontend": "Complete React dashboard with D3.js charts", "backend": "FastAPI service with ML pipeline", "ml": "TensorFlow models and training scripts", "documentation": "ML model documentation and API reference"}'::jsonb,
  ARRAY[
    'Setting up the Development Environment',
    'Building Interactive Data Visualizations',
    'Implementing Machine Learning Models',
    'Creating Real-time Data Pipelines',
    'Building the Dashboard Interface',
    'Deploying ML Models to Production',
    'Setting up Monitoring & Alerting',
    'Scaling and Performance Optimization'
  ],
  '{"name": "Dr. Michael Chen", "expertise": "AI/ML & Data Science", "experience": "10+ years", "rating": 4.9, "sessions": 200, "image": "/placeholder.svg"}'::jsonb
),
(
  'Healthcare Management System',
  'Comprehensive healthcare platform with patient management, appointment scheduling, and telemedicine features',
  'A complete healthcare management system designed for clinics and hospitals. Includes patient record management, appointment scheduling, billing, telemedicine capabilities, prescription management, and comprehensive reporting.',
  'Healthcare Technology',
  'Advanced',
  '5 months',
  38900,
  59900,
  ARRAY['Vue.js', 'Laravel', 'MySQL', 'WebRTC', 'PHP', 'Tailwind CSS'],
  '/placeholder.svg',
  ARRAY[
    'Patient Record Management',
    'Appointment Scheduling System',
    'Telemedicine Video Consultations',
    'Prescription Management',
    'Billing & Invoice Generation',
    'Insurance Claims Processing',
    'Medical History Tracking',
    'Lab Results Integration',
    'Reporting & Analytics'
  ],
  '{"frontend": "Vue.js 3 with Composition API", "backend": "Laravel 9 with RESTful APIs", "database": "MySQL with proper indexing", "realtime": "WebRTC for video consultations", "deployment": "LAMP stack on dedicated server"}'::jsonb,
  '{"frontend": "Vue.js application with components", "backend": "Laravel API with authentication", "database": "MySQL schema with sample data", "documentation": "Complete API documentation and user guide"}'::jsonb,
  ARRAY[
    'Project Architecture Overview',
    'Setting up Laravel Backend',
    'Building Vue.js Frontend',
    'Implementing Patient Management',
    'Creating Appointment System',
    'Integrating Video Calling',
    'Building Billing Module',
    'Security & Compliance Setup'
  ],
  '{"name": "Emily Davis", "expertise": "Healthcare Technology", "experience": "7+ years", "rating": 4.8, "sessions": 120, "image": "/placeholder.svg"}'::jsonb
);

-- Update projects_catalog with ratings and reviews
UPDATE public.projects_catalog SET rating = 5.0, reviews_count = 24 WHERE title = 'E-commerce Mobile App';
UPDATE public.projects_catalog SET rating = 5.0, reviews_count = 18 WHERE title = 'AI Dashboard Analytics';
UPDATE public.projects_catalog SET rating = 4.8, reviews_count = 32 WHERE title = 'Healthcare Management System';

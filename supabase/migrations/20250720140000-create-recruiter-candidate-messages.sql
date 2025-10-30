-- Create table for recruiter-candidate chat messages
CREATE TABLE public.recruiter_candidate_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  recruiter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  candidate_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL CHECK (message_type IN ('text', 'image', 'file', 'link')),
  content TEXT NOT NULL, -- message text or file/link URL
  file_name TEXT, -- for files/images
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_read BOOLEAN DEFAULT FALSE
);

-- Enable Row Level Security
ALTER TABLE public.recruiter_candidate_messages ENABLE ROW LEVEL SECURITY;

-- RLS: Only recruiter or candidate can view their messages
CREATE POLICY "Recruiter or candidate can view their chat messages" ON public.recruiter_candidate_messages
  FOR SELECT USING (
    recruiter_id = auth.uid() OR candidate_id = auth.uid() OR sender_id = auth.uid()
  );

-- RLS: Only recruiter or candidate can insert messages
CREATE POLICY "Recruiter or candidate can send messages" ON public.recruiter_candidate_messages
  FOR INSERT WITH CHECK (
    recruiter_id = auth.uid() OR candidate_id = auth.uid() OR sender_id = auth.uid()
  );

-- Create storage bucket for chat files
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-files', 'chat-files', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for chat-files bucket
CREATE POLICY "Users can upload chat files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'chat-files');
CREATE POLICY "Users can view chat files" ON storage.objects
  FOR SELECT USING (bucket_id = 'chat-files');
CREATE POLICY "Users can delete chat files" ON storage.objects
  FOR DELETE USING (bucket_id = 'chat-files'); 
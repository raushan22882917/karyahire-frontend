-- Create table for storing question likes/dislikes
CREATE TABLE public.question_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_id UUID NOT NULL REFERENCES public.company_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  like_type TEXT NOT NULL CHECK (like_type IN ('like', 'dislike')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Ensure one user can only have one like/dislike per question
  UNIQUE(question_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.question_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for question likes
CREATE POLICY "Users can view all question likes" 
ON public.question_likes 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own question likes" 
ON public.question_likes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own question likes" 
ON public.question_likes 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own question likes" 
ON public.question_likes 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_question_likes_updated_at
BEFORE UPDATE ON public.question_likes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_question_likes_question_id ON public.question_likes(question_id);
CREATE INDEX idx_question_likes_user_id ON public.question_likes(user_id);
CREATE INDEX idx_question_likes_like_type ON public.question_likes(like_type);

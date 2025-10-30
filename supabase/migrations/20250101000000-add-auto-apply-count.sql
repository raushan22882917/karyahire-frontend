-- Add auto-apply count field to profiles table
-- This field tracks how many auto-apply attempts a user has purchased
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS auto_apply_count INTEGER DEFAULT 0;

-- Add comment to explain the field
COMMENT ON COLUMN public.profiles.auto_apply_count IS 'Number of auto-apply attempts purchased by the user. Count-based plans instead of monthly subscriptions.';

-- Create index for better performance when querying auto-apply counts
CREATE INDEX IF NOT EXISTS idx_profiles_auto_apply_count ON public.profiles(auto_apply_count);

-- Update RLS policies if needed (profiles table should already have RLS enabled)
-- Users can only see and update their own auto-apply count

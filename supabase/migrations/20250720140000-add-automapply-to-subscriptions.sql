-- Migration: Add automapply_enabled to subscriptions table
ALTER TABLE public.subscriptions 
ADD COLUMN IF NOT EXISTS automapply_enabled BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.subscriptions.automapply_enabled IS 'Indicates if the user has access to the automapply feature.'; 
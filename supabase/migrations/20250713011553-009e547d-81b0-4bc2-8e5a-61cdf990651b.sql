-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create hiring workflows table for recruiters to manage multiple processes
CREATE TABLE public.hiring_workflows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recruiter_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create hiring workflow stages table for customizable stages
CREATE TABLE public.hiring_workflow_stages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_id UUID NOT NULL REFERENCES public.hiring_workflows(id) ON DELETE CASCADE,
  stage_name TEXT NOT NULL,
  stage_type TEXT NOT NULL CHECK (stage_type IN ('trigger', 'process', 'output')),
  description TEXT,
  icon_name TEXT,
  color TEXT,
  order_index INTEGER NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT false,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(workflow_id, order_index)
);

-- Enable Row Level Security
ALTER TABLE public.hiring_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hiring_workflow_stages ENABLE ROW LEVEL SECURITY;

-- Create policies for hiring_workflows
CREATE POLICY "Recruiters can view their own workflows" 
ON public.hiring_workflows 
FOR SELECT 
USING (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can create their own workflows" 
ON public.hiring_workflows 
FOR INSERT 
WITH CHECK (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can update their own workflows" 
ON public.hiring_workflows 
FOR UPDATE 
USING (auth.uid() = recruiter_id);

CREATE POLICY "Recruiters can delete their own workflows" 
ON public.hiring_workflows 
FOR DELETE 
USING (auth.uid() = recruiter_id);

-- Create policies for hiring_workflow_stages
CREATE POLICY "Recruiters can view stages of their workflows" 
ON public.hiring_workflow_stages 
FOR SELECT 
USING (EXISTS(
  SELECT 1 FROM public.hiring_workflows 
  WHERE id = workflow_id AND recruiter_id = auth.uid()
));

CREATE POLICY "Recruiters can create stages for their workflows" 
ON public.hiring_workflow_stages 
FOR INSERT 
WITH CHECK (EXISTS(
  SELECT 1 FROM public.hiring_workflows 
  WHERE id = workflow_id AND recruiter_id = auth.uid()
));

CREATE POLICY "Recruiters can update stages of their workflows" 
ON public.hiring_workflow_stages 
FOR UPDATE 
USING (EXISTS(
  SELECT 1 FROM public.hiring_workflows 
  WHERE id = workflow_id AND recruiter_id = auth.uid()
));

CREATE POLICY "Recruiters can delete stages of their workflows" 
ON public.hiring_workflow_stages 
FOR DELETE 
USING (EXISTS(
  SELECT 1 FROM public.hiring_workflows 
  WHERE id = workflow_id AND recruiter_id = auth.uid()
));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_hiring_workflows_updated_at
BEFORE UPDATE ON public.hiring_workflows
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hiring_workflow_stages_updated_at
BEFORE UPDATE ON public.hiring_workflow_stages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
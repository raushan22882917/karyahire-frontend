import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'pending' | 'active' | 'completed' | 'paused';
  startDate?: string;
  endDate?: string;
  duration?: number; // in hours
  isTimeBased: boolean;
  data?: any;
  nextStepId?: string;
}

export interface Workflow {
  id: string;
  name: string;
  jobId?: string;
  jobTitle?: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
}

export const useHiringWorkflows = (recruiterId?: string) => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadWorkflows = async () => {
    if (!recruiterId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: supabaseError } = await supabase
        .from('hiring_workflows')
        .select(`
          *,
          jobs(title, company)
        `)
        .eq('recruiter_id', recruiterId)
        .order('created_at', { ascending: false });

      if (supabaseError) throw supabaseError;

      const formattedWorkflows = data?.map(workflow => ({
        id: workflow.id,
        name: workflow.name,
        jobId: workflow.job_id,
        jobTitle: workflow.jobs?.title,
        status: workflow.status,
        steps: workflow.steps || [],
        createdAt: workflow.created_at,
        updatedAt: workflow.updated_at
      })) || [];

      setWorkflows(formattedWorkflows);
    } catch (err: any) {
      console.error('Error loading workflows:', err);
      setError(err.message || 'Failed to load workflows');
      toast({
        title: "Error",
        description: "Failed to load workflows",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createWorkflow = async (workflowData: { name: string; jobId?: string; steps: WorkflowStep[] }) => {
    if (!recruiterId) return null;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: supabaseError } = await supabase
        .from('hiring_workflows')
        .insert({
          name: workflowData.name,
          job_id: workflowData.jobId,
          recruiter_id: recruiterId,
          status: 'draft',
          steps: workflowData.steps
        })
        .select()
        .single();

      if (supabaseError) throw supabaseError;

      const newWorkflow: Workflow = {
        id: data.id,
        name: data.name,
        jobId: data.job_id,
        status: data.status,
        steps: data.steps || [],
        createdAt: data.created_at,
        updatedAt: data.updated_at
      };

      setWorkflows(prev => [newWorkflow, ...prev]);
      
      toast({
        title: "Success",
        description: "Workflow created successfully"
      });

      return newWorkflow;
    } catch (err: any) {
      console.error('Error creating workflow:', err);
      setError(err.message || 'Failed to create workflow');
      toast({
        title: "Error",
        description: "Failed to create workflow",
        variant: "destructive"
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateWorkflow = async (workflowId: string, updates: Partial<Workflow>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: supabaseError } = await supabase
        .from('hiring_workflows')
        .update(updates)
        .eq('id', workflowId);

      if (supabaseError) throw supabaseError;

      setWorkflows(prev => prev.map(w => 
        w.id === workflowId ? { ...w, ...updates } : w
      ));
      
      toast({
        title: "Success",
        description: "Workflow updated successfully"
      });
    } catch (err: any) {
      console.error('Error updating workflow:', err);
      setError(err.message || 'Failed to update workflow');
      toast({
        title: "Error",
        description: "Failed to update workflow",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteWorkflow = async (workflowId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error: supabaseError } = await supabase
        .from('hiring_workflows')
        .delete()
        .eq('id', workflowId);

      if (supabaseError) throw supabaseError;

      setWorkflows(prev => prev.filter(w => w.id !== workflowId));
      
      toast({
        title: "Success",
        description: "Workflow deleted successfully"
      });
    } catch (err: any) {
      console.error('Error deleting workflow:', err);
      setError(err.message || 'Failed to delete workflow');
      toast({
        title: "Error",
        description: "Failed to delete workflow",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateStepStatus = async (workflowId: string, stepId: string, status: WorkflowStep['status']) => {
    try {
      const workflow = workflows.find(w => w.id === workflowId);
      if (!workflow) return;

      const updatedSteps = workflow.steps.map(step => {
        if (step.id === stepId) {
          return {
            ...step,
            status,
            startDate: status === 'active' ? new Date().toISOString() : step.startDate,
            endDate: status === 'completed' ? new Date().toISOString() : step.endDate
          };
        }
        return step;
      });

      await updateWorkflow(workflowId, { steps: updatedSteps });
    } catch (err: any) {
      console.error('Error updating step status:', err);
    }
  };

  useEffect(() => {
    if (recruiterId) {
      loadWorkflows();
    }
  }, [recruiterId]);

  return {
    workflows,
    loading,
    error,
    loadWorkflows,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    updateStepStatus,
    refresh: loadWorkflows
  };
};
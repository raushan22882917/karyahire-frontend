import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface ResumeAnalysis {
  id: string;
  user_id: string;
  file_name: string;
  file_size?: number;
  file_type?: string;
  analysis_status: 'pending' | 'processing' | 'completed' | 'failed';
  analysis_data?: {
    // Legacy format
    ats_score?: number;
    sections?: Record<string, number>;
    suggestions?: Array<{
      title: string;
      description: string;
      impact?: string;
    }>;
    missing_keywords?: string[];
    
    // New format
    candidate_info?: {
      name: string;
      email: string;
      phone: string;
      location: string;
      linkedin?: string;
      portfolio?: string;
    };
    summary?: string;
    experience?: Array<{
      "Company Name": string;
      "Job Title": string;
      "Duration": string;
      "Key Responsibilities / Achievements": string[];
    }>;
    education?: Array<{
      "Degree": string;
      "Institute Name": string;
      "Duration": string;
      "CGPA / Percentage"?: string;
    }>;
    skills?: {
      technical: string[];
      tools: string[];
      soft_skills: string[];
    };
    projects?: Array<{
      "Project Title": string;
      "Description": string;
      "Tech Stack": string[];
      "Link"?: string;
    }>;
    certifications?: Array<{
      name?: string;
      title?: string;
      issuer?: string;
      date?: string;
    }>;
    experience_level?: {
      level: string;
      message: string;
      ai_assessment: string;
    };
  };
  error_message?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export const useResumeAnalyses = () => {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState<ResumeAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalyses = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('resume_analyses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setAnalyses(data || []);
    } catch (err) {
      console.error('Error fetching resume analyses:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analyses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, [user]);

  const createAnalysis = async (file: File): Promise<ResumeAnalysis> => {
    if (!user) throw new Error('User not authenticated');

    const newAnalysis: Omit<ResumeAnalysis, 'id' | 'created_at' | 'updated_at'> = {
      user_id: user.id,
      file_name: file.name,
      file_size: file.size,
      file_type: file.type,
      analysis_status: 'pending',
    };

    const { data, error: insertError } = await supabase
      .from('resume_analyses')
      .insert(newAnalysis)
      .select()
      .single();

    if (insertError) throw insertError;

    return data;
  };

  const updateAnalysis = async (id: string, updates: Partial<ResumeAnalysis>): Promise<ResumeAnalysis> => {
    const { data, error: updateError } = await supabase
      .from('resume_analyses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    return data;
  };

  const deleteAnalysis = async (id: string): Promise<void> => {
    const { error: deleteError } = await supabase
      .from('resume_analyses')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;
  };

  return {
    analyses,
    isLoading,
    error,
    createAnalysis,
    updateAnalysis,
    deleteAnalysis,
    refetch: fetchAnalyses,
  };
};

export const useUploadResume = () => {
  const { createAnalysis, updateAnalysis } = useResumeAnalyses();
  const [isPending, setIsPending] = useState(false);

  const mutateAsync = async (file: File): Promise<ResumeAnalysis> => {
    setIsPending(true);
    let analysis: ResumeAnalysis | null = null;

    try {
      // Create initial analysis record
      analysis = await createAnalysis(file);

      // Update status to processing
      await updateAnalysis(analysis.id, { analysis_status: 'processing' });

      // Prepare form data for API
      const formData = new FormData();
      formData.append('file', file);

      // Call external API
      const response = await fetch('http://127.0.0.1:8000/analyze-resume', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Update analysis with results
      const completedAnalysis = await updateAnalysis(analysis.id, {
        analysis_status: 'completed',
        analysis_data: result, // Store the complete response as-is
        completed_at: new Date().toISOString(),
      });

      return completedAnalysis;

    } catch (error) {
      // Update analysis status to failed
      if (analysis?.id) {
        await updateAnalysis(analysis.id, {
          analysis_status: 'failed',
          error_message: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      throw error;
    } finally {
      setIsPending(false);
    }
  };

  return {
    mutateAsync,
    isPending,
  };
}; 
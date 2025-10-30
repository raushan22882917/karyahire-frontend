import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ChatMessage {
  id: string;
  job_id: string;
  recruiter_id: string;
  candidate_id: string;
  sender_id: string;
  message_type: 'text' | 'image' | 'file' | 'link';
  content: string;
  file_name?: string | null;
  created_at: string;
  is_read: boolean;
}

export const useRecruiterChat = (jobId: string | null, recruiterId: string | null, candidateId: string | null) => {
  const queryClient = useQueryClient();

  // Fetch messages for this job, recruiter, and candidate
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['recruiter-chat', jobId, recruiterId, candidateId],
    queryFn: async () => {
      if (!jobId || !recruiterId || !candidateId) return [];
      const { data, error } = await supabase
        .from('recruiter_candidate_messages')
        .select('*')
        .eq('job_id', jobId)
        .eq('recruiter_id', recruiterId)
        .eq('candidate_id', candidateId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as ChatMessage[];
    },
    enabled: !!jobId && !!recruiterId && !!candidateId,
    refetchInterval: 3000, // Poll for new messages every 3s
  });

  // Send a message (text, link, image, file)
  const sendMessageMutation = useMutation({
    mutationFn: async (msg: Omit<ChatMessage, 'id' | 'created_at' | 'is_read'>) => {
      const { data, error } = await supabase
        .from('recruiter_candidate_messages')
        .insert({ ...msg })
        .select()
        .single();
      if (error) throw error;
      return data as ChatMessage;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruiter-chat', jobId, recruiterId, candidateId] });
    },
  });

  // Upload a file to Supabase Storage (chat-files bucket)
  const uploadFile = async (file: File, userId: string) => {
    const ext = file.name.split('.').pop();
    const filePath = `${userId}/${Date.now()}_${file.name}`;
    const { data, error } = await supabase.storage.from('chat-files').upload(filePath, file, { upsert: false });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from('chat-files').getPublicUrl(filePath);
    return { url: publicUrl, fileName: file.name };
  };

  return {
    messages,
    isLoading,
    sendMessage: sendMessageMutation.mutateAsync,
    uploadFile,
  };
};

export const useUnreadChatCount = (candidateId: string | null) => {
  return useQuery({
    queryKey: ['unread-chat-count', candidateId],
    queryFn: async () => {
      if (!candidateId) return 0;
      const { count, error } = await supabase
        .from('recruiter_candidate_messages')
        .select('id', { count: 'exact', head: true })
        .eq('candidate_id', candidateId)
        .eq('is_read', false)
        .neq('sender_id', candidateId);
      if (error) throw error;
      return count || 0;
    },
    enabled: !!candidateId,
    refetchInterval: 5000,
  });
}; 
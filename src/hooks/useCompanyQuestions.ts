import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CompanyQuestion {
  id: string;
  user_id: string;
  company_name: string;
  position: string;
  question_text: string;
  question_type: string;
  difficulty_level: string;
  interview_round?: string;
  tags?: string[];
  file_url?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
  };
  like_count?: number;
  dislike_count?: number;
  user_like?: 'like' | 'dislike' | null;
}

export interface NewCompanyQuestion {
  company_name: string;
  position: string;
  question_text: string;
  question_type: string;
  difficulty_level: string;
  interview_round?: string;
  tags?: string[];
  file_url?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
}

export const useCompanyQuestions = () => {
  return useQuery({
    queryKey: ["company-questions"],
    queryFn: async () => {
      // First, get all company questions
      const { data: questions, error: questionsError } = await supabase
        .from("company_questions")
        .select("*")
        .order("created_at", { ascending: false });

      if (questionsError) throw questionsError;

      // Then, get user profiles for the questions
      if (questions && questions.length > 0) {
        const userIds = [...new Set(questions.map(q => q.user_id))];
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", userIds);

        if (profilesError) throw profilesError;

        // Get like counts for each question
        const questionIds = questions.map(q => q.id);
        const { data: likeCounts, error: likeError } = await supabase
          .from("question_likes")
          .select("question_id, like_type")
          .in("question_id", questionIds);

        if (likeError) throw likeError;

        // Calculate like/dislike counts
        const likeStats = likeCounts.reduce((acc: Record<string, { likes: number, dislikes: number }>, like) => {
          if (!acc[like.question_id]) {
            acc[like.question_id] = { likes: 0, dislikes: 0 };
          }
          if (like.like_type === 'like') {
            acc[like.question_id].likes++;
          } else {
            acc[like.question_id].dislikes++;
          }
          return acc;
        }, {});

        // Get current user's like status if authenticated
        const { data: { user } } = await supabase.auth.getUser();
        let userLikes: Record<string, 'like' | 'dislike'> = {};
        
        if (user) {
          const { data: userLikeData, error: userLikeError } = await supabase
            .from("question_likes")
            .select("question_id, like_type")
            .eq("user_id", user.id)
            .in("question_id", questionIds);

          if (!userLikeError && userLikeData) {
            userLikes = userLikeData.reduce((acc, like) => {
              acc[like.question_id] = like.like_type as 'like' | 'dislike';
              return acc;
            }, {} as Record<string, 'like' | 'dislike'>);
          }
        }

        // Merge all the data
        const questionsWithProfiles = questions.map(question => ({
          ...question,
          profiles: profiles?.find(p => p.id === question.user_id) || null,
          like_count: likeStats[question.id]?.likes || 0,
          dislike_count: likeStats[question.id]?.dislikes || 0,
          user_like: userLikes[question.id] || null
        }));

        return questionsWithProfiles as CompanyQuestion[];
      }

      return questions as CompanyQuestion[];
    },
  });
};


export const useAddCompanyQuestion = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (questionData: NewCompanyQuestion) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("company_questions")
        .insert([{ ...questionData, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-question-count"] });
      toast({
        title: "Success",
        description: "Company question added successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add company question",
        variant: "destructive",
      });
    },
  });
};

export const useUploadFile = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (file: File) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('company-question-files')
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('company-question-files')
        .getPublicUrl(fileName);

      return {
        file_url: publicUrl,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
      };
    },
    onError: (error: any) => {
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload file",
        variant: "destructive",
      });
    },
  });
};

export const useToggleLike = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ questionId, likeType }: { questionId: string; likeType: 'like' | 'dislike' }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Check if user already has a like/dislike for this question
      const { data: existingLike, error: checkError } = await supabase
        .from("question_likes")
        .select("id, like_type")
        .eq("question_id", questionId)
        .eq("user_id", user.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') throw checkError; // PGRST116 = no rows returned

      if (existingLike) {
        if (existingLike.like_type === likeType) {
          // Remove like/dislike if clicking the same button
          const { error: deleteError } = await supabase
            .from("question_likes")
            .delete()
            .eq("id", existingLike.id);

          if (deleteError) throw deleteError;
          return { action: 'removed', likeType: null };
        } else {
          // Update existing like/dislike
          const { error: updateError } = await supabase
            .from("question_likes")
            .update({ like_type: likeType })
            .eq("id", existingLike.id);

          if (updateError) throw updateError;
          return { action: 'updated', likeType };
        }
      } else {
        // Insert new like/dislike
        const { error: insertError } = await supabase
          .from("question_likes")
          .insert([{ question_id: questionId, user_id: user.id, like_type: likeType }]);

        if (insertError) throw insertError;
        return { action: 'added', likeType };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-questions"] });
      toast({
        title: "Success",
        description: "Like updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update like",
        variant: "destructive",
      });
    },
  });
};

export const useUserCompanyQuestions = () => {
  return useQuery({
    queryKey: ["user-company-questions"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data: questions, error } = await supabase
        .from("company_questions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return questions as CompanyQuestion[];
    },
  });
};

export const useUpdateCompanyQuestion = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<NewCompanyQuestion> }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Verify the question belongs to the user
      const { data: existingQuestion, error: checkError } = await supabase
        .from("company_questions")
        .select("user_id")
        .eq("id", id)
        .single();

      if (checkError) throw checkError;
      if (existingQuestion.user_id !== user.id) {
        throw new Error("You can only edit your own questions");
      }

      const { data, error } = await supabase
        .from("company_questions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-company-questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-question-count"] });
      toast({
        title: "Success",
        description: "Question updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update question",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteCompanyQuestion = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Verify the question belongs to the user
      const { data: existingQuestion, error: checkError } = await supabase
        .from("company_questions")
        .select("user_id, file_url")
        .eq("id", id)
        .single();

      if (checkError) throw checkError;
      if (existingQuestion.user_id !== user.id) {
        throw new Error("You can only delete your own questions");
      }

      // Delete the file from storage if it exists
      if (existingQuestion.file_url) {
        const filePath = existingQuestion.file_url.split('/').pop();
        if (filePath) {
          await supabase.storage
            .from('company-question-files')
            .remove([filePath]);
        }
      }

      const { error } = await supabase
        .from("company_questions")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-company-questions"] });
      queryClient.invalidateQueries({ queryKey: ["user-question-count"] });
      toast({
        title: "Success",
        description: "Question deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete question",
        variant: "destructive",
      });
    },
  });
};
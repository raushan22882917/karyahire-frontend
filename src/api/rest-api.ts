import { supabase } from '@/integrations/supabase/client';

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ChatSession {
  id: string;
  companyName: string;
  position: string;
  language: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  type: 'user' | 'ai';
  message: string;
  timestamp: string;
  audioUrl?: string;
}

class RESTAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_SUPABASE_URL || '';
  }

  /**
   * Generic API request method
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * HR Preparation Endpoints
   */
  async sendMessage(
    message: string,
    companyName: string,
    position: string,
    chatHistory: any[],
    language: string = 'English'
  ): Promise<APIResponse<{ response: string }>> {
    return this.request('/functions/v1/hr-preparation', {
      method: 'POST',
      body: JSON.stringify({
        message,
        companyName,
        position,
        chatHistory,
        userLanguage: language,
      }),
    });
  }

  /**
   * Voice Transcription Endpoint
   */
  async transcribeAudio(
    audioData: string,
    language: string = 'en'
  ): Promise<APIResponse<{ transcription: string }>> {
    return this.request('/functions/v1/voice-transcribe', {
      method: 'POST',
      body: JSON.stringify({
        audioData,
        language,
      }),
    });
  }

  /**
   * Voice Synthesis Endpoint
   */
  async synthesizeSpeech(
    text: string,
    voice: string = 'alloy',
    language: string = 'en'
  ): Promise<APIResponse<{ audioData: string }>> {
    return this.request('/functions/v1/voice-synthesize', {
      method: 'POST',
      body: JSON.stringify({
        text,
        voice,
        language,
      }),
    });
  }

  /**
   * Get Company Information
   */
  async getCompanyInfo(companyName: string): Promise<APIResponse<any>> {
    return this.request(`/rest/v1/companies?name=eq.${encodeURIComponent(companyName)}`, {
      method: 'GET',
    });
  }

  /**
   * Get Position Information
   */
  async getPositionInfo(position: string): Promise<APIResponse<any>> {
    return this.request(`/rest/v1/positions?title=eq.${encodeURIComponent(position)}`, {
      method: 'GET',
    });
  }

  /**
   * Save Chat Session
   */
  async saveChatSession(session: Omit<ChatSession, 'id' | 'createdAt' | 'updatedAt'>): Promise<APIResponse<ChatSession>> {
    return this.request('/rest/v1/chat_sessions', {
      method: 'POST',
      body: JSON.stringify({
        ...session,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
    });
  }

  /**
   * Get Chat Sessions
   */
  async getChatSessions(): Promise<APIResponse<ChatSession[]>> {
    return this.request('/rest/v1/chat_sessions?order=created_at.desc', {
      method: 'GET',
    });
  }

  /**
   * Save Chat Message
   */
  async saveChatMessage(message: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<APIResponse<ChatMessage>> {
    return this.request('/rest/v1/chat_messages', {
      method: 'POST',
      body: JSON.stringify({
        ...message,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  /**
   * Get Chat Messages for Session
   */
  async getChatMessages(sessionId: string): Promise<APIResponse<ChatMessage[]>> {
    return this.request(`/rest/v1/chat_messages?session_id=eq.${sessionId}&order=timestamp.asc`, {
      method: 'GET',
    });
  }

  /**
   * Delete Chat Session
   */
  async deleteChatSession(sessionId: string): Promise<APIResponse<void>> {
    return this.request(`/rest/v1/chat_sessions?id=eq.${sessionId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Get Interview Tips
   */
  async getInterviewTips(category: string): Promise<APIResponse<any[]>> {
    return this.request(`/rest/v1/interview_tips?category=eq.${encodeURIComponent(category)}`, {
      method: 'GET',
    });
  }

  /**
   * Get Common Questions
   */
  async getCommonQuestions(position: string): Promise<APIResponse<any[]>> {
    return this.request(`/rest/v1/common_questions?position=eq.${encodeURIComponent(position)}`, {
      method: 'GET',
    });
  }

  /**
   * Upload Resume
   */
  async uploadResume(file: File): Promise<APIResponse<{ url: string }>> {
    try {
      const fileName = `${Date.now()}-${file.name}`;
      const { data, error } = await supabase.storage
        .from('resumes')
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('resumes')
        .getPublicUrl(fileName);

      return { success: true, data: { url: publicUrl } };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      };
    }
  }

  /**
   * Get User Profile
   */
  async getUserProfile(): Promise<APIResponse<any>> {
    return this.request('/rest/v1/profiles?select=*', {
      method: 'GET',
    });
  }

  /**
   * Update User Profile
   */
  async updateUserProfile(profile: any): Promise<APIResponse<any>> {
    return this.request('/rest/v1/profiles', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  }

  /**
   * Get Analytics
   */
  async getAnalytics(sessionId: string): Promise<APIResponse<any>> {
    return this.request(`/rest/v1/analytics?session_id=eq.${sessionId}`, {
      method: 'GET',
    });
  }

  /**
   * Health Check
   */
  async healthCheck(): Promise<APIResponse<{ status: string; timestamp: string }>> {
    try {
      const response = await fetch(`${this.baseURL}/functions/v1/health-check`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
      });

      if (!response.ok) {
        // If function doesn't exist, return a basic health status
        if (response.status === 404) {
          return {
            success: true,
            data: {
              status: 'deployment_required',
              timestamp: new Date().toISOString(),
              message: 'Edge Functions need to be deployed'
            }
          };
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Health check failed:', error);
      
      // Return a graceful error response
      return {
        success: false,
        data: {
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          message: 'Edge Functions not deployed'
        },
        error: error instanceof Error ? error.message : 'Health check failed'
      };
    }
  }
}

// Export singleton instance
export const restAPI = new RESTAPI();

// Types are already exported as interfaces above

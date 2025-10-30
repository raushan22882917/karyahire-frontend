// KaryaHire Chat System API Integration
// Comprehensive AI-powered chat system for job seekers, recruiters, and general users

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  userType?: 'job_seeker' | 'recruiter' | 'general';
}

export interface ChatResponse {
  response: string;
  session_id: string;
  timestamp: string;
  suggestions: string[];
}

export interface ChatRequest {
  message: string;
  user_type: 'job_seeker' | 'recruiter' | 'general';
  session_id?: string;
}

class KaryaHireChatAPI {
  private baseUrl: string;
  private sessionId: string | null = null;

  constructor() {
    // Use environment variable or default to local development
    this.baseUrl = import.meta.env.VITE_CHAT_API_URL || 'http://127.0.0.1:8000';
  }

  // Generate a unique session ID
  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Detect user type based on context or user profile
  private detectUserType(): 'job_seeker' | 'recruiter' | 'general' {
    // This could be enhanced to detect based on user profile, current page, etc.
    // For now, default to general support
    return 'general';
  }

  // Send message to KaryaHire Chat API
  async sendMessage(message: string, userType?: 'job_seeker' | 'recruiter' | 'general'): Promise<ChatResponse> {
    try {
      const requestData: ChatRequest = {
        message: message.trim(),
        user_type: userType || this.detectUserType(),
        session_id: this.sessionId || undefined
      };

      const response = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`Chat API error: ${response.status} ${response.statusText}`);
      }

      const data: ChatResponse = await response.json();
      
      // Store session ID for future requests
      if (data.session_id) {
        this.sessionId = data.session_id;
      }

      return data;
    } catch (error) {
      console.error('Chat API Error:', error);
      
      // Fallback response when API is unavailable
      return this.getFallbackResponse(message, userType);
    }
  }

  // Get chat history for current session
  async getChatHistory(): Promise<ChatMessage[]> {
    if (!this.sessionId) {
      return [];
    }

    try {
      const response = await fetch(`${this.baseUrl}/chat/history/${this.sessionId}`);
      
      if (!response.ok) {
        throw new Error(`History API error: ${response.status}`);
      }

      const data = await response.json();
      return data.messages || [];
    } catch (error) {
      console.error('Chat History Error:', error);
      return [];
    }
  }

  // Get contextual suggestions based on user type
  async getSuggestions(userType: 'job_seeker' | 'recruiter' | 'general'): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/suggestions/${userType}`);
      
      if (!response.ok) {
        throw new Error(`Suggestions API error: ${response.status}`);
      }

      const data = await response.json();
      return data.suggestions || [];
    } catch (error) {
      console.error('Suggestions API Error:', error);
      return this.getDefaultSuggestions(userType);
    }
  }

  // Clear chat history
  async clearHistory(): Promise<void> {
    if (!this.sessionId) {
      return;
    }

    try {
      await fetch(`${this.baseUrl}/chat/history/${this.sessionId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Clear History Error:', error);
    }
  }

  // Fallback response when API is unavailable
  private getFallbackResponse(message: string, userType?: string): ChatResponse {
    const fallbackResponses = {
      job_seeker: {
        response: "I'm here to help with your job search! I can assist you with account setup, resume uploads, job searching, application tracking, and more. What would you like help with?",
        suggestions: [
          "How do I upload my resume?",
          "How do I search for remote jobs?",
          "How do I track my applications?",
          "How do I create a professional profile?"
        ]
      },
      recruiter: {
        response: "I'm your recruitment assistant! I can help you with job posting, candidate management, subscription plans, and platform features. How can I assist you today?",
        suggestions: [
          "How do I post a job?",
          "How do I view applicants?",
          "How do I upgrade my plan?",
          "How do I contact candidates?"
        ]
      },
      general: {
        response: "Hello! I'm KaryaHire AI assistant. I can help you with account management, platform features, password recovery, and general support. What do you need help with?",
        suggestions: [
          "How do I create an account?",
          "I forgot my password",
          "How do I contact support?",
          "What features are available?"
        ]
      }
    };

    const userTypeKey = userType || 'general';
    const fallback = fallbackResponses[userTypeKey as keyof typeof fallbackResponses] || fallbackResponses.general;

    return {
      response: fallback.response,
      session_id: this.generateSessionId(),
      timestamp: new Date().toISOString(),
      suggestions: fallback.suggestions
    };
  }

  // Default suggestions when API is unavailable
  private getDefaultSuggestions(userType: 'job_seeker' | 'recruiter' | 'general'): string[] {
    const defaultSuggestions = {
      job_seeker: [
        "How do I upload my resume?",
        "How do I search for remote jobs?",
        "How do I track my applications?",
        "How do I create a professional profile?",
        "How do I set up job alerts?"
      ],
      recruiter: [
        "How do I post a job?",
        "How do I view applicants?",
        "How do I upgrade my plan?",
        "How do I contact candidates?",
        "How do I manage my job postings?"
      ],
      general: [
        "How do I create an account?",
        "I forgot my password",
        "How do I contact support?",
        "What features are available?",
        "How do I update my profile?"
      ]
    };

    return defaultSuggestions[userType] || defaultSuggestions.general;
  }

  // Test API connection
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/test`, {
        method: 'POST',
      });
      return response.ok;
    } catch (error) {
      console.error('API Connection Test Failed:', error);
      return false;
    }
  }

  // Get current session ID
  getSessionId(): string | null {
    return this.sessionId;
  }

  // Set session ID (useful for restoring sessions)
  setSessionId(sessionId: string): void {
    this.sessionId = sessionId;
  }
}

// Export singleton instance
export const karyaHireChatAPI = new KaryaHireChatAPI();


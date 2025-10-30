import { supabase } from '@/integrations/supabase/client';

export interface HRPreparationRequest {
  message: string;
  companyName: string;
  position: string;
  chatHistory: Array<{
    type: 'user' | 'ai';
    message: string;
    time: string;
  }>;
  userLanguage: string;
}

export interface VoiceTranscribeRequest {
  audioData: string; // base64 encoded audio
  language: string;
}

export interface VoiceSynthesizeRequest {
  text: string;
  voice: string;
  language: string;
}

export interface HRPreparationResponse {
  success: boolean;
  response: string;
  error?: string;
}

export interface VoiceTranscribeResponse {
  success: boolean;
  transcription: string;
  error?: string;
}

export interface VoiceSynthesizeResponse {
  success: boolean;
  audioData: string; // base64 encoded audio
  error?: string;
}

class HRPreparationAPI {
  private baseURL: string;
  private apiKey: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_SUPABASE_URL || '';
    this.apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  }

  /**
   * Send HR preparation request
   */
  async getHRPreparation(data: HRPreparationRequest): Promise<HRPreparationResponse> {
    try {
      const { data: response, error } = await supabase.functions.invoke('hr-preparation', {
        body: data,
      });

      if (error) {
        throw error;
      }

      return response as HRPreparationResponse;
    } catch (error) {
      console.error('HR Preparation API Error:', error);
      return {
        success: false,
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Transcribe voice to text
   */
  async transcribeVoice(data: VoiceTranscribeRequest): Promise<VoiceTranscribeResponse> {
    try {
      const { data: response, error } = await supabase.functions.invoke('voice-transcribe', {
        body: data,
      });

      if (error) {
        throw error;
      }

      return response as VoiceTranscribeResponse;
    } catch (error) {
      console.error('Voice Transcription API Error:', error);
      return {
        success: false,
        transcription: "",
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Synthesize text to speech
   */
  async synthesizeVoice(data: VoiceSynthesizeRequest): Promise<VoiceSynthesizeResponse> {
    try {
      const { data: response, error } = await supabase.functions.invoke('voice-synthesize', {
        body: data,
      });

      if (error) {
        throw error;
      }

      return response as VoiceSynthesizeResponse;
    } catch (error) {
      console.error('Voice Synthesis API Error:', error);
      return {
        success: false,
        audioData: "",
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get company-specific interview questions
   */
  async getCompanyQuestions(companyName: string, position: string): Promise<string[]> {
    try {
      const response = await this.getHRPreparation({
        message: `Generate 5 specific interview questions for ${position} role at ${companyName}`,
        companyName,
        position,
        chatHistory: [],
        userLanguage: 'English'
      });

      if (response.success) {
        // Parse the response to extract questions
        const questions = response.response
          .split('\n')
          .filter(line => line.trim().match(/^\d+\.|^-/))
          .map(q => q.replace(/^\d+\.\s*|^-\s*/, '').trim())
          .filter(q => q.length > 0);

        return questions.slice(0, 5);
      }

      return [];
    } catch (error) {
      console.error('Error getting company questions:', error);
      return [];
    }
  }

  /**
   * Get behavioral questions
   */
  async getBehavioralQuestions(): Promise<string[]> {
    const defaultQuestions = [
      "Tell me about a time when you had to work with a difficult team member.",
      "Describe a situation where you had to meet a tight deadline.",
      "Give me an example of when you had to learn something new quickly.",
      "Tell me about a time when you had to resolve a conflict.",
      "Describe a project where you had to take initiative."
    ];

    return defaultQuestions;
  }

  /**
   * Get salary negotiation tips
   */
  async getSalaryTips(companyName: string, position: string): Promise<string> {
    try {
      const response = await this.getHRPreparation({
        message: `Provide salary negotiation tips for ${position} role at ${companyName}`,
        companyName,
        position,
        chatHistory: [],
        userLanguage: 'English'
      });

      return response.success ? response.response : "Research the market rate for your position and experience level.";
    } catch (error) {
      return "Research the market rate for your position and experience level.";
    }
  }

  /**
   * Get company culture information
   */
  async getCompanyCulture(companyName: string): Promise<string> {
    try {
      const response = await this.getHRPreparation({
        message: `What is the company culture like at ${companyName}?`,
        companyName,
        position: "General",
        chatHistory: [],
        userLanguage: 'English'
      });

      return response.success ? response.response : "Research the company's values and culture through their website and employee reviews.";
    } catch (error) {
      return "Research the company's values and culture through their website and employee reviews.";
    }
  }
}

// Export singleton instance
export const hrPreparationAPI = new HRPreparationAPI();

// Export types for external use
export type {
  HRPreparationRequest,
  VoiceTranscribeRequest,
  VoiceSynthesizeRequest,
  HRPreparationResponse,
  VoiceTranscribeResponse,
  VoiceSynthesizeResponse
};

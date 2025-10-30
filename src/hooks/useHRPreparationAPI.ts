import { useState, useCallback } from 'react';
import { hrPreparationAPI, HRPreparationRequest, HRPreparationResponse } from '@/api/hr-preparation';
import { restAPI, APIResponse, ChatSession, ChatMessage } from '@/api/rest-api';

interface UseHRPreparationAPIState {
  isLoading: boolean;
  error: string | null;
  lastResponse: HRPreparationResponse | null;
}

export const useHRPreparationAPI = () => {
  const [state, setState] = useState<UseHRPreparationAPIState>({
    isLoading: false,
    error: null,
    lastResponse: null,
  });

  /**
   * Send HR preparation message
   */
  const sendMessage = useCallback(async (
    message: string,
    companyName: string,
    position: string,
    chatHistory: any[],
    language: string = 'English'
  ): Promise<HRPreparationResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await hrPreparationAPI.getHRPreparation({
        message,
        companyName,
        position,
        chatHistory,
        userLanguage: language,
      });

      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        lastResponse: response,
        error: response.success ? null : response.error || 'Failed to get response'
      }));

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: errorMessage 
      }));
      
      return {
        success: false,
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        error: errorMessage
      };
    }
  }, []);

  /**
   * Get company-specific questions
   */
  const getCompanyQuestions = useCallback(async (
    companyName: string,
    position: string
  ): Promise<string[]> => {
    try {
      return await hrPreparationAPI.getCompanyQuestions(companyName, position);
    } catch (error) {
      console.error('Error getting company questions:', error);
      return [];
    }
  }, []);

  /**
   * Get behavioral questions
   */
  const getBehavioralQuestions = useCallback(async (): Promise<string[]> => {
    try {
      return await hrPreparationAPI.getBehavioralQuestions();
    } catch (error) {
      console.error('Error getting behavioral questions:', error);
      return [];
    }
  }, []);

  /**
   * Get salary tips
   */
  const getSalaryTips = useCallback(async (
    companyName: string,
    position: string
  ): Promise<string> => {
    try {
      return await hrPreparationAPI.getSalaryTips(companyName, position);
    } catch (error) {
      console.error('Error getting salary tips:', error);
      return "Research the market rate for your position and experience level.";
    }
  }, []);

  /**
   * Get company culture info
   */
  const getCompanyCulture = useCallback(async (companyName: string): Promise<string> => {
    try {
      return await hrPreparationAPI.getCompanyCulture(companyName);
    } catch (error) {
      console.error('Error getting company culture:', error);
      return "Research the company's values and culture through their website and employee reviews.";
    }
  }, []);

  /**
   * Save chat session
   */
  const saveChatSession = useCallback(async (
    session: Omit<ChatSession, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<APIResponse<ChatSession>> => {
    try {
      return await restAPI.saveChatSession(session);
    } catch (error) {
      console.error('Error saving chat session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save session'
      };
    }
  }, []);

  /**
   * Get chat sessions
   */
  const getChatSessions = useCallback(async (): Promise<APIResponse<ChatSession[]>> => {
    try {
      return await restAPI.getChatSessions();
    } catch (error) {
      console.error('Error getting chat sessions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get sessions'
      };
    }
  }, []);

  /**
   * Save chat message
   */
  const saveChatMessage = useCallback(async (
    message: Omit<ChatMessage, 'id' | 'timestamp'>
  ): Promise<APIResponse<ChatMessage>> => {
    try {
      return await restAPI.saveChatMessage(message);
    } catch (error) {
      console.error('Error saving chat message:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save message'
      };
    }
  }, []);

  /**
   * Get chat messages for session
   */
  const getChatMessages = useCallback(async (sessionId: string): Promise<APIResponse<ChatMessage[]>> => {
    try {
      return await restAPI.getChatMessages(sessionId);
    } catch (error) {
      console.error('Error getting chat messages:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get messages'
      };
    }
  }, []);

  /**
   * Delete chat session
   */
  const deleteChatSession = useCallback(async (sessionId: string): Promise<APIResponse<void>> => {
    try {
      return await restAPI.deleteChatSession(sessionId);
    } catch (error) {
      console.error('Error deleting chat session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete session'
      };
    }
  }, []);

  /**
   * Health check
   */
  const healthCheck = useCallback(async (): Promise<APIResponse<{ status: string; timestamp: string }>> => {
    try {
      return await restAPI.healthCheck();
    } catch (error) {
      console.error('Health check failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Health check failed'
      };
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    // State
    isLoading: state.isLoading,
    error: state.error,
    lastResponse: state.lastResponse,

    // Methods
    sendMessage,
    getCompanyQuestions,
    getBehavioralQuestions,
    getSalaryTips,
    getCompanyCulture,
    saveChatSession,
    getChatSessions,
    saveChatMessage,
    getChatMessages,
    deleteChatSession,
    healthCheck,
    clearError,
  };
};

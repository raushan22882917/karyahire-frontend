import { useState, useCallback } from 'react';
import {
  hrRoundAPI,
  HRRoundAPIResponse,
  InterviewSession,
  InterviewQuestion,
  CreateInterviewRequest,
  VoiceInterviewRequest,
  ComprehensiveInterviewRequest,
  VoiceComprehensiveInterviewRequest,
  VoiceTranscribeRequest,
  VoiceEvaluationRequest,
  VoiceModel,
  HRRound,
} from '@/api/hr-round-api';

interface UseHRRoundAPIState {
  isLoading: boolean;
  error: string | null;
  sessionId: string | null;
  currentSession: InterviewSession | null;
  questions: InterviewQuestion[];
  voiceModels: VoiceModel[];
  hrRounds: Record<string, HRRound> | null;
}

export const useHRRoundAPI = () => {
  const [state, setState] = useState<UseHRRoundAPIState>({
    isLoading: false,
    error: null,
    sessionId: null,
    currentSession: null,
    questions: [],
    voiceModels: [],
    hrRounds: null,
  });

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Basic Interview Session Management

  /**
   * Create a new interview session
   */
  const createInterview = useCallback(async (request: CreateInterviewRequest): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.createInterview(request);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          sessionId: response.data.session_id,
          questions: response.data.questions || [],
          currentSession: {
            session_id: response.data.session_id,
            candidate_name: request.candidate_name,
            candidate_email: request.candidate_email,
            position: request.position,
            company_name: request.company_name,
            interview_date: request.interview_date,
            duration_minutes: request.duration_minutes,
            interviewer_name: request.interviewer_name,
            interviewer_email: request.interviewer_email,
            focus_areas: request.focus_areas,
            session_status: 'SCHEDULED',
            created_at: new Date().toISOString(),
            questions: response.data.questions || [],
          },
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create interview session';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Get interview session details
   */
  const getInterviewSession = useCallback(async (sessionId: string): Promise<HRRoundAPIResponse<InterviewSession>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.getInterviewSession(sessionId);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          currentSession: response.data,
          sessionId: response.data.session_id,
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get interview session';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Generate questions for a position
   */
  const generateQuestions = useCallback(async (
    position: string,
    companyName: string,
    focusAreas: string[],
    durationMinutes: number = 60
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.generateQuestions(position, companyName, focusAreas, durationMinutes);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          questions: response.data.questions || [],
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate questions';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  // Voice Features

  /**
   * Create voice interview session
   */
  const createVoiceInterview = useCallback(async (request: VoiceInterviewRequest): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.createVoiceInterview(request);

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          sessionId: response.data.session_id,
          questions: response.data.questions || [],
          currentSession: {
            session_id: response.data.session_id,
            candidate_name: request.candidate_name,
            candidate_email: request.candidate_email,
            position: request.position,
            company_name: request.company_name,
            interview_date: request.interview_date,
            duration_minutes: request.duration_minutes,
            interviewer_name: request.interviewer_name,
            interviewer_email: request.interviewer_email,
            focus_areas: request.focus_areas,
            session_status: 'SCHEDULED',
            created_at: new Date().toISOString(),
            questions: response.data.questions || [],
          },
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create voice interview session';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Transcribe audio
   */
  const transcribeAudio = useCallback(async (
    audioBlob: Blob,
    sessionId: string,
    questionId?: string
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.transcribeAudioBlob(audioBlob, sessionId, questionId);
      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to transcribe audio';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Convert text to speech
   */
  const textToSpeech = useCallback(async (
    text: string,
    voiceModel: string = 'alloy',
    speed: number = 1.0
  ): Promise<Blob | null> => {
    setLoading(true);
    setError(null);

    try {
      const audioBlob = await hrRoundAPI.synthesizeTextToBlob(text, voiceModel, speed);
      setLoading(false);
      return audioBlob;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to synthesize speech';
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  }, [setLoading, setError]);

  /**
   * Evaluate voice response
   */
  const evaluateVoiceResponse = useCallback(async (
    request: VoiceEvaluationRequest
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.evaluateVoiceResponse(request);
      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to evaluate voice response';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  // Comprehensive Interview Process

  /**
   * Create comprehensive interview process
   */
  const createComprehensiveInterview = useCallback(async (
    request: ComprehensiveInterviewRequest
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.createComprehensiveInterview(request);
      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create comprehensive interview';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Create voice comprehensive interview
   */
  const createVoiceComprehensiveInterview = useCallback(async (
    request: VoiceComprehensiveInterviewRequest
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.createVoiceComprehensiveInterview(request);
      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create voice comprehensive interview';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  // Utility Methods

  /**
   * Get supported voice models
   */
  const getSupportedVoiceModels = useCallback(async (): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.getSupportedVoiceModels();

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          voiceModels: response.data.voice_models || [],
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get voice models';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Get HR rounds overview
   */
  const getHRRoundsOverview = useCallback(async (): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.getHRRoundsOverview();

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          hrRounds: response.data.hr_rounds || {},
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get HR rounds overview';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Get round-specific questions
   */
  const getRoundQuestions = useCallback(async (
    roundType: string,
    position: string,
    companyName: string,
    roleLevel: string = 'Mid-Level',
    resumeAnalysisId?: string
  ): Promise<HRRoundAPIResponse<any>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await hrRoundAPI.getRoundQuestions(
        roundType,
        position,
        companyName,
        resumeAnalysisId,
        roleLevel
      );

      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          questions: response.data.questions || [],
        }));
      }

      setLoading(false);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get round questions';
      setError(errorMessage);
      setLoading(false);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [setLoading, setError]);

  /**
   * Health check
   */
  const healthCheck = useCallback(async (): Promise<HRRoundAPIResponse<any>> => {
    try {
      return await hrRoundAPI.healthCheck();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Health check failed',
      };
    }
  }, []);

  /**
   * Reset state
   */
  const resetState = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      sessionId: null,
      currentSession: null,
      questions: [],
      voiceModels: [],
      hrRounds: null,
    });
  }, []);

  return {
    // State
    isLoading: state.isLoading,
    error: state.error,
    sessionId: state.sessionId,
    currentSession: state.currentSession,
    questions: state.questions,
    voiceModels: state.voiceModels,
    hrRounds: state.hrRounds,

    // Methods
    createInterview,
    getInterviewSession,
    generateQuestions,
    createVoiceInterview,
    transcribeAudio,
    textToSpeech,
    evaluateVoiceResponse,
    createComprehensiveInterview,
    createVoiceComprehensiveInterview,
    getSupportedVoiceModels,
    getHRRoundsOverview,
    getRoundQuestions,
    healthCheck,
    clearError,
    resetState,
  };
};

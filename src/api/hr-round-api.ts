// HR Round API Integration
// Base URL: http://127.0.0.1:8000

export interface HRRoundAPIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface InterviewSession {
  session_id: string;
  candidate_name: string;
  candidate_email: string;
  position: string;
  company_name: string;
  interview_date: string;
  duration_minutes: number;
  interviewer_name: string;
  interviewer_email: string;
  focus_areas: string[];
  session_status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  created_at: string;
  questions?: InterviewQuestion[];
  evaluations?: any[];
}

export interface InterviewQuestion {
  question_id: string;
  question_text: string;
  question_type: 'technical' | 'behavioral' | 'situational' | 'cultural_fit' | 'leadership' | 'problem_solving';
  difficulty_level: 'easy' | 'medium' | 'hard';
  expected_answer: string;
  evaluation_criteria: string[];
  follow_up_questions: string[];
  time_allotted: number; // minutes
  category: string;
  audio_output?: {
    audio_data: string;
    audio_format: string;
    text_content: string;
    voice_model: string;
    speed: number;
    session_id: string;
  };
}

export interface CreateInterviewRequest {
  candidate_name: string;
  candidate_email: string;
  position: string;
  company_name: string;
  interview_date: string;
  duration_minutes: number;
  interviewer_name: string;
  interviewer_email: string;
  focus_areas: string[];
}

export interface VoiceInterviewRequest extends CreateInterviewRequest {
  voice_mode: 'text_only' | 'voice_only' | 'hybrid';
  language: string;
  voice_model: string;
  resume_analysis_id?: string;
}

export interface ComprehensiveInterviewRequest {
  candidate_name: string;
  candidate_email: string;
  position: string;
  company_name: string;
  interviewer_name: string;
  interviewer_email: string;
  interview_date: string;
  role_level: 'Junior' | 'Mid-Level' | 'Senior' | 'Lead' | 'Manager' | 'Director' | 'Executive';
  resume_analysis_id?: string;
}

export interface VoiceComprehensiveInterviewRequest extends ComprehensiveInterviewRequest {
  voice_mode: 'text_only' | 'voice_only' | 'hybrid';
  voice_model: string;
  language: string;
}

export interface EvaluationRequest {
  evaluations: Array<{
    question_id: string;
    candidate_response: {
      question_id: string;
      response_text: string;
      response_time: number;
      confidence_level: number;
    };
    evaluator_feedback: string;
    scores: Array<{
      criteria_name: string;
      score: number;
      comments: string;
      weight: number;
    }>;
    overall_score: number;
    strengths_observed: string[];
    areas_for_improvement: string[];
    follow_up_required: boolean;
  }>;
  hr_feedback: {
    overall_performance: number;
    communication_skills: number;
    problem_solving_ability: number;
    cultural_fit: number;
    technical_competency: number;
    leadership_potential: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string;
    hiring_decision: 'STRONG_HIRE' | 'HIRE' | 'MAYBE' | 'NO_HIRE';
    salary_recommendation: string;
    additional_notes?: string;
  };
}

export interface VoiceTranscribeRequest {
  session_id: string;
  audio_data: string; // base64 encoded
  audio_format: string;
  action: 'transcribe';
  question_id?: string;
}

export interface VoiceTranscribeResponse {
  session_id: string;
  action: string;
  success: boolean;
  result: {
    transcription: string;
    confidence: number;
    language: string;
    processing_time: number;
  };
  error_message?: string;
}

export interface VoiceSynthesizeRequest {
  text: string;
  voice_model: string;
  speed?: number;
  audio_format?: string;
}

export interface VoiceSynthesizeResponse {
  audio_data: string;
  audio_format: string;
  voice_model: string;
  speed: number;
  text_content: string;
  message: string;
}

export interface VoiceEvaluationRequest {
  session_id: string;
  transcribed_text: string;
  question_id: string;
}

export interface VoiceEvaluationResponse {
  session_id: string;
  question_id: string;
  evaluation: {
    overall_score: number;
    communication_clarity: number;
    content_relevance: number;
    confidence_level: string;
    strengths: string[];
    improvements: string[];
    follow_up_needed: boolean;
    follow_up_questions: string[];
    detailed_feedback: string;
  };
  message: string;
}

export interface VoiceModel {
  model: string;
  description: string;
}

export interface HRRound {
  name: string;
  duration_minutes: number;
  duration_hours: number;
  purpose: string;
  focus_areas: string[];
  difficulty: string;
}

class HRRoundAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = 'http://127.0.0.1:8000';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<HRRoundAPIResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data,
        message: data.message,
      };
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async formRequest<T>(
    endpoint: string,
    formData: FormData
  ): Promise<HRRoundAPIResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data,
        message: data.message,
      };
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Basic HR Round Endpoints

  /**
   * Create a new interview session
   */
  async createInterview(request: CreateInterviewRequest): Promise<HRRoundAPIResponse<{
    session_id: string;
    questions: InterviewQuestion[];
    message: string;
    interview_guidelines: string[];
  }>> {
    return this.request('/hr-round/create-interview', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Get interview session details
   */
  async getInterviewSession(sessionId: string): Promise<HRRoundAPIResponse<InterviewSession>> {
    return this.request(`/hr-round/session/${sessionId}`);
  }

  /**
   * Evaluate interview responses
   */
  async evaluateInterview(
    sessionId: string,
    evaluation: EvaluationRequest
  ): Promise<HRRoundAPIResponse<any>> {
    return this.request(`/hr-round/evaluate/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify(evaluation),
    });
  }

  /**
   * Get all interview sessions
   */
  async getAllSessions(): Promise<HRRoundAPIResponse<{
    sessions: InterviewSession[];
    total_count: number;
  }>> {
    return this.request('/hr-round/sessions');
  }

  /**
   * Get candidate assessments
   */
  async getCandidateAssessments(candidateEmail: string): Promise<HRRoundAPIResponse<{
    candidate_email: string;
    assessments: any[];
    total_count: number;
  }>> {
    return this.request(`/hr-round/candidate/${candidateEmail}/assessments`);
  }

  /**
   * Get interview guidelines
   */
  async getInterviewGuidelines(): Promise<HRRoundAPIResponse<{
    guidelines: string[];
    total_count: number;
  }>> {
    return this.request('/hr-round/guidelines');
  }

  /**
   * Generate questions for a position
   */
  async generateQuestions(
    position: string,
    companyName: string,
    focusAreas: string[],
    durationMinutes: number
  ): Promise<HRRoundAPIResponse<{
    position: string;
    company_name: string;
    focus_areas: string[];
    duration_minutes: number;
    questions: InterviewQuestion[];
    total_questions: number;
  }>> {
    const formData = new FormData();
    formData.append('position', position);
    formData.append('company_name', companyName);
    formData.append('focus_areas', focusAreas.join(','));
    formData.append('duration_minutes', durationMinutes.toString());

    return this.formRequest('/hr-round/generate-questions', formData);
  }

  /**
   * Integrate with resume analysis
   */
  async integrateResumeAnalysis(
    analysisId: string,
    candidateName: string,
    candidateEmail: string,
    position: string,
    companyName: string,
    interviewerName: string,
    interviewerEmail: string,
    interviewDate: string,
    durationMinutes: number
  ): Promise<HRRoundAPIResponse<any>> {
    const formData = new FormData();
    formData.append('candidate_name', candidateName);
    formData.append('candidate_email', candidateEmail);
    formData.append('position', position);
    formData.append('company_name', companyName);
    formData.append('interviewer_name', interviewerName);
    formData.append('interviewer_email', interviewerEmail);
    formData.append('interview_date', interviewDate);
    formData.append('duration_minutes', durationMinutes.toString());

    return this.formRequest(`/hr-round/integrate-resume-analysis/${analysisId}`, formData);
  }

  // Comprehensive Interview Process

  /**
   * Create comprehensive interview process
   */
  async createComprehensiveInterview(
    request: ComprehensiveInterviewRequest
  ): Promise<HRRoundAPIResponse<any>> {
    const formData = new FormData();
    formData.append('candidate_name', request.candidate_name);
    formData.append('candidate_email', request.candidate_email);
    formData.append('position', request.position);
    formData.append('company_name', request.company_name);
    formData.append('interviewer_name', request.interviewer_name);
    formData.append('interviewer_email', request.interviewer_email);
    formData.append('interview_date', request.interview_date);
    formData.append('role_level', request.role_level);
    if (request.resume_analysis_id) {
      formData.append('resume_analysis_id', request.resume_analysis_id);
    }

    return this.formRequest('/hr-round/comprehensive-interview', formData);
  }

  // Voice-Enabled Endpoints

  /**
   * Create voice interview session
   */
  async createVoiceInterview(request: VoiceInterviewRequest): Promise<HRRoundAPIResponse<{
    session_id: string;
    questions: InterviewQuestion[];
    message: string;
    interview_guidelines: string[];
    voice_instructions: string[];
  }>> {
    return this.request('/hr-round/voice/create-interview', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Transcribe audio
   */
  async transcribeAudio(request: VoiceTranscribeRequest): Promise<HRRoundAPIResponse<VoiceTranscribeResponse>> {
    return this.request('/hr-round/voice/transcribe', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Convert text to speech
   */
  async textToSpeech(request: VoiceSynthesizeRequest): Promise<HRRoundAPIResponse<VoiceSynthesizeResponse>> {
    const formData = new FormData();
    formData.append('text', request.text);
    formData.append('voice_model', request.voice_model);
    formData.append('speed', (request.speed || 1.0).toString());
    formData.append('audio_format', request.audio_format || 'mp3');

    return this.formRequest('/hr-round/voice/text-to-speech', formData);
  }

  /**
   * Evaluate voice response
   */
  async evaluateVoiceResponse(request: VoiceEvaluationRequest): Promise<HRRoundAPIResponse<VoiceEvaluationResponse>> {
    const formData = new FormData();
    formData.append('session_id', request.session_id);
    formData.append('transcribed_text', request.transcribed_text);
    formData.append('question_id', request.question_id);

    return this.formRequest('/hr-round/voice/evaluate-response', formData);
  }

  /**
   * Get supported voice models
   */
  async getSupportedVoiceModels(): Promise<HRRoundAPIResponse<{
    voice_models: VoiceModel[];
    total_models: number;
    message: string;
  }>> {
    return this.request('/hr-round/voice/supported-models');
  }

  /**
   * Get voice instructions
   */
  async getVoiceInstructions(): Promise<HRRoundAPIResponse<{
    voice_instructions: string[];
    audio_quality_tips: string[];
    total_instructions: number;
    total_tips: number;
    message: string;
  }>> {
    return this.request('/hr-round/voice/instructions');
  }

  /**
   * Create voice comprehensive interview
   */
  async createVoiceComprehensiveInterview(
    request: VoiceComprehensiveInterviewRequest
  ): Promise<HRRoundAPIResponse<any>> {
    const formData = new FormData();
    formData.append('candidate_name', request.candidate_name);
    formData.append('candidate_email', request.candidate_email);
    formData.append('position', request.position);
    formData.append('company_name', request.company_name);
    formData.append('interviewer_name', request.interviewer_name);
    formData.append('interviewer_email', request.interviewer_email);
    formData.append('interview_date', request.interview_date);
    formData.append('role_level', request.role_level);
    formData.append('voice_mode', request.voice_mode);
    formData.append('voice_model', request.voice_model);
    formData.append('language', request.language);
    if (request.resume_analysis_id) {
      formData.append('resume_analysis_id', request.resume_analysis_id);
    }

    return this.formRequest('/hr-round/voice/comprehensive-interview', formData);
  }

  // Individual Round Management

  /**
   * Get round-specific questions
   */
  async getRoundQuestions(
    roundType: string,
    position: string,
    companyName: string,
    resumeAnalysisId?: string,
    roleLevel: string = 'Mid-Level'
  ): Promise<HRRoundAPIResponse<{
    round_type: string;
    position: string;
    company_name: string;
    role_level: string;
    questions: InterviewQuestion[];
    total_questions: number;
    message: string;
  }>> {
    const params = new URLSearchParams({
      position,
      company_name: companyName,
      role_level: roleLevel,
    });
    if (resumeAnalysisId) {
      params.append('resume_analysis_id', resumeAnalysisId);
    }

    return this.request(`/hr-round/rounds/${roundType}/questions?${params.toString()}`);
  }

  /**
   * Get all round guidelines
   */
  async getAllRoundGuidelines(): Promise<HRRoundAPIResponse<{
    round_guidelines: Record<string, string[]>;
    total_rounds: number;
    message: string;
  }>> {
    return this.request('/hr-round/rounds/guidelines');
  }

  /**
   * Get all evaluation criteria
   */
  async getAllEvaluationCriteria(): Promise<HRRoundAPIResponse<{
    evaluation_criteria: Record<string, any>;
    total_rounds: number;
    message: string;
  }>> {
    return this.request('/hr-round/rounds/evaluation-criteria');
  }

  /**
   * Get HR rounds overview
   */
  async getHRRoundsOverview(): Promise<HRRoundAPIResponse<{
    hr_rounds: Record<string, HRRound>;
    total_duration: {
      junior_mid_level: string;
      senior_level: string;
    };
    message: string;
  }>> {
    return this.request('/hr-round/rounds/overview');
  }

  // Utility Methods

  /**
   * Health check
   */
  async healthCheck(): Promise<HRRoundAPIResponse<{ status: string; timestamp: string }>> {
    return this.request('/health');
  }

  /**
   * Convert blob to base64
   */
  private async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Remove data URL prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Convert base64 to blob
   */
  private base64ToBlob(base64: string, mimeType: string = 'audio/mp3'): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }

  /**
   * Helper method to transcribe audio blob
   */
  async transcribeAudioBlob(
    audioBlob: Blob,
    sessionId: string,
    questionId?: string
  ): Promise<HRRoundAPIResponse<VoiceTranscribeResponse>> {
    const base64Audio = await this.blobToBase64(audioBlob);
    return this.transcribeAudio({
      session_id: sessionId,
      audio_data: base64Audio,
      audio_format: audioBlob.type.split('/')[1] || 'webm',
      action: 'transcribe',
      question_id: questionId,
    });
  }

  /**
   * Helper method to synthesize text and return audio blob
   */
  async synthesizeTextToBlob(
    text: string,
    voiceModel: string = 'alloy',
    speed: number = 1.0
  ): Promise<Blob | null> {
    const response = await this.textToSpeech({
      text,
      voice_model: voiceModel,
      speed,
      audio_format: 'mp3',
    });

    if (response.success && response.data?.audio_data) {
      return this.base64ToBlob(response.data.audio_data, 'audio/mp3');
    }

    return null;
  }
}

// Export singleton instance
export const hrRoundAPI = new HRRoundAPI();

// Export types for external use
export type {
  HRRoundAPIResponse,
  InterviewSession,
  InterviewQuestion,
  CreateInterviewRequest,
  VoiceInterviewRequest,
  ComprehensiveInterviewRequest,
  VoiceComprehensiveInterviewRequest,
  EvaluationRequest,
  VoiceTranscribeRequest,
  VoiceTranscribeResponse,
  VoiceSynthesizeRequest,
  VoiceSynthesizeResponse,
  VoiceEvaluationRequest,
  VoiceEvaluationResponse,
  VoiceModel,
  HRRound,
};

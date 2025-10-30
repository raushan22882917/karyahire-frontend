import { useState, useRef, useCallback } from 'react';
import { useHRRoundAPI } from './useHRRoundAPI';

interface VoiceChatHRState {
  isRecording: boolean;
  isTranscribing: boolean;
  isSynthesizing: boolean;
  audioBlob: Blob | null;
  audioUrl: string | null;
  transcription: string;
  error: string | null;
  currentAudio: HTMLAudioElement | null;
}

export const useVoiceChatHR = () => {
  const [state, setState] = useState<VoiceChatHRState>({
    isRecording: false,
    isTranscribing: false,
    isSynthesizing: false,
    audioBlob: null,
    audioUrl: null,
    transcription: '',
    error: null,
    currentAudio: null,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { transcribeAudio, textToSpeech } = useHRRoundAPI();

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, error: null }));
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        setState(prev => ({
          ...prev,
          audioBlob,
          audioUrl,
          isRecording: false,
        }));
      };

      mediaRecorder.start();
      setState(prev => ({ ...prev, isRecording: true }));
      
    } catch (error) {
      console.error('Error starting recording:', error);
      setState(prev => ({ 
        ...prev, 
        error: 'Failed to start recording. Please check microphone permissions.',
        isRecording: false 
      }));
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && state.isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  }, [state.isRecording]);

  const transcribeAudioHR = useCallback(async (
    sessionId: string,
    questionId?: string
  ) => {
    if (!state.audioBlob) return;

    try {
      setState(prev => ({ ...prev, isTranscribing: true, error: null }));

      const response = await transcribeAudio(state.audioBlob, sessionId, questionId);

      if (response.success && response.data?.result) {
        setState(prev => ({
          ...prev,
          transcription: response.data.result.transcription,
          isTranscribing: false,
        }));
      } else {
        throw new Error(response.error || 'Transcription failed');
      }

    } catch (error) {
      console.error('Error transcribing audio:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to transcribe audio. Please try again.',
        isTranscribing: false,
      }));
    }
  }, [state.audioBlob, transcribeAudio]);

  const synthesizeSpeechHR = useCallback(async (
    text: string, 
    voiceModel: string = 'alloy',
    autoPlay: boolean = true
  ) => {
    try {
      setState(prev => ({ ...prev, isSynthesizing: true, error: null }));

      const audioBlob = await textToSpeech(text, voiceModel, 1.0);

      if (audioBlob) {
        const audioUrl = URL.createObjectURL(audioBlob);

        if (autoPlay) {
          const audio = new Audio(audioUrl);
          audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
            setState(prev => ({ ...prev, currentAudio: null }));
          };
          
          await audio.play();
          setState(prev => ({ ...prev, currentAudio: audio }));
        }

        setState(prev => ({
          ...prev,
          isSynthesizing: false,
        }));
      } else {
        throw new Error('Failed to generate audio');
      }

    } catch (error) {
      console.error('Error synthesizing speech:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to synthesize speech. Please try again.',
        isSynthesizing: false,
      }));
    }
  }, [textToSpeech]);

  const stopCurrentAudio = useCallback(() => {
    if (state.currentAudio) {
      state.currentAudio.pause();
      state.currentAudio.currentTime = 0;
      setState(prev => ({ ...prev, currentAudio: null }));
    }
  }, [state.currentAudio]);

  const clearAudio = useCallback(() => {
    if (state.audioUrl) {
      URL.revokeObjectURL(state.audioUrl);
    }
    if (state.currentAudio) {
      state.currentAudio.pause();
    }
    setState(prev => ({
      ...prev,
      audioBlob: null,
      audioUrl: null,
      transcription: '',
      currentAudio: null,
    }));
  }, [state.audioUrl, state.currentAudio]);

  const playAudioFromBlob = useCallback(async (audioBlob: Blob) => {
    try {
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setState(prev => ({ ...prev, currentAudio: null }));
      };
      
      await audio.play();
      setState(prev => ({ ...prev, currentAudio: audio }));
    } catch (error) {
      console.error('Error playing audio:', error);
      setError('Failed to play audio');
    }
  }, [setError]);

  return {
    // State
    isRecording: state.isRecording,
    isTranscribing: state.isTranscribing,
    isSynthesizing: state.isSynthesizing,
    audioBlob: state.audioBlob,
    audioUrl: state.audioUrl,
    transcription: state.transcription,
    error: state.error,
    currentAudio: state.currentAudio,

    // Methods
    startRecording,
    stopRecording,
    transcribeAudioHR,
    synthesizeSpeechHR,
    stopCurrentAudio,
    clearAudio,
    playAudioFromBlob,
    clearError,
  };
};

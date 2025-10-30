import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface VoiceChatState {
  isRecording: boolean;
  isTranscribing: boolean;
  isSynthesizing: boolean;
  audioBlob: Blob | null;
  audioUrl: string | null;
  transcription: string;
  error: string | null;
}

export const useVoiceChat = () => {
  const [state, setState] = useState<VoiceChatState>({
    isRecording: false,
    isTranscribing: false,
    isSynthesizing: false,
    audioBlob: null,
    audioUrl: null,
    transcription: '',
    error: null,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, error: null }));
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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

  const transcribeAudio = useCallback(async (language = 'en') => {
    if (!state.audioBlob) return;

    try {
      setState(prev => ({ ...prev, isTranscribing: true, error: null }));

      // Convert blob to base64
      const arrayBuffer = await state.audioBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      const { data, error } = await supabase.functions.invoke('voice-transcribe', {
        body: {
          audioData: base64Audio,
          language,
        },
      });

      if (error) throw error;

      if (data.success) {
        setState(prev => ({
          ...prev,
          transcription: data.transcription,
          isTranscribing: false,
        }));
      } else {
        throw new Error(data.error || 'Transcription failed');
      }

    } catch (error) {
      console.error('Error transcribing audio:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to transcribe audio. Please try again.',
        isTranscribing: false,
      }));
    }
  }, [state.audioBlob]);

  const synthesizeSpeech = useCallback(async (text: string, voice = 'alloy') => {
    try {
      setState(prev => ({ ...prev, isSynthesizing: true, error: null }));

      const { data, error } = await supabase.functions.invoke('voice-synthesize', {
        body: {
          text,
          voice,
        },
      });

      if (error) throw error;

      if (data.success) {
        // Convert base64 to blob and create audio URL
        const audioBuffer = Uint8Array.from(atob(data.audioData), c => c.charCodeAt(0));
        const audioBlob = new Blob([audioBuffer], { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(audioBlob);

        // Play the audio
        const audio = new Audio(audioUrl);
        await audio.play();

        setState(prev => ({
          ...prev,
          isSynthesizing: false,
        }));

        // Clean up the URL after playing
        setTimeout(() => {
          URL.revokeObjectURL(audioUrl);
        }, 1000);

      } else {
        throw new Error(data.error || 'Speech synthesis failed');
      }

    } catch (error) {
      console.error('Error synthesizing speech:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to synthesize speech. Please try again.',
        isSynthesizing: false,
      }));
    }
  }, []);

  const clearAudio = useCallback(() => {
    if (state.audioUrl) {
      URL.revokeObjectURL(state.audioUrl);
    }
    setState(prev => ({
      ...prev,
      audioBlob: null,
      audioUrl: null,
      transcription: '',
    }));
  }, [state.audioUrl]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    startRecording,
    stopRecording,
    transcribeAudio,
    synthesizeSpeech,
    clearAudio,
    clearError,
  };
};

import { useState, useRef, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Mic, 
  MicOff, 
  Square, 
  Volume2, 
  VolumeX,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RealTimeVoiceInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  autoSubmit?: boolean;
  showAudioLevel?: boolean;
}

export const RealTimeVoiceInput = ({
  value,
  onChange,
  onSubmit,
  placeholder = "Type or speak your message...",
  disabled = false,
  className,
  autoSubmit = true,
  showAudioLevel = true,
}: RealTimeVoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setRecordingDuration(0);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });

      // Set up audio level monitoring
      if (showAudioLevel) {
        audioContextRef.current = new AudioContext();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        source.connect(analyserRef.current);
        
        const monitorAudioLevel = () => {
          if (analyserRef.current && isRecording) {
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
            setAudioLevel(average / 255);
            animationFrameRef.current = requestAnimationFrame(monitorAudioLevel);
          }
        };
        monitorAudioLevel();
      }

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
        await transcribeAudio(audioBlob);
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      setError('Failed to start recording. Please check microphone permissions.');
      setIsRecording(false);
    }
  }, [isRecording, showAudioLevel]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsTranscribing(true);
      
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
  }, [isRecording]);

  // Transcribe audio
  const transcribeAudio = async (audioBlob: Blob) => {
    try {
      setIsTranscribing(true);
      
      // Convert blob to base64
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      // Here you would call your transcription API
      // For now, we'll simulate with a timeout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate transcription result
      const simulatedTranscription = "This is a simulated transcription of your voice input.";
      onChange(simulatedTranscription);
      
      // Auto-submit if enabled
      if (autoSubmit && simulatedTranscription.trim()) {
        setTimeout(() => {
          onSubmit();
        }, 500);
      }
      
      setIsTranscribing(false);
      setError(null);
      
    } catch (error) {
      console.error('Error transcribing audio:', error);
      setError('Failed to transcribe audio. Please try again.');
      setIsTranscribing(false);
    }
  };

  // Handle voice input toggle
  const handleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Error Display */}
      {error && (
        <div className="flex items-center gap-2 p-2 bg-red-500/10 border border-red-500/30 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span className="text-sm text-red-300">{error}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setError(null)}
            className="ml-auto text-red-400 hover:text-red-300"
          >
            ×
          </Button>
        </div>
      )}

      {/* Input Area */}
      <div className="relative flex gap-2">
        <div className="flex-1 relative">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled || isTranscribing}
            className={cn(
              "pr-12 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500",
              isRecording && "border-red-500/50 bg-red-500/5"
            )}
          />
          
          {/* Recording Indicator */}
          {isRecording && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div className={cn(
                  "w-2 h-2 rounded-full animate-pulse",
                  audioLevel > 0.7 ? "bg-red-500" : 
                  audioLevel > 0.4 ? "bg-yellow-500" : "bg-green-500"
                )} />
                <span className="text-xs text-red-400">
                  {formatDuration(recordingDuration)}
                </span>
              </div>
            </div>
          )}

          {/* Transcribing Indicator */}
          {isTranscribing && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-orange-400 animate-spin" />
              <span className="text-xs text-orange-400">Transcribing...</span>
            </div>
          )}
        </div>

        {/* Voice Input Button */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleVoiceInput}
          disabled={disabled || isTranscribing}
          className={cn(
            "h-10 w-10 transition-all duration-200",
            isRecording 
              ? "bg-red-500 text-white border-red-500 hover:bg-red-600" 
              : "bg-gray-800 text-orange-300 border-orange-500/30 hover:bg-orange-500/10"
          )}
        >
          {isRecording ? (
            <MicOff className="h-4 w-4" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </Button>

        {/* Submit Button */}
        <Button
          type="button"
          onClick={onSubmit}
          disabled={!value.trim() || disabled || isRecording || isTranscribing}
          className="h-10 w-10 bg-orange-500 hover:bg-orange-600 text-white"
        >
          <CheckCircle className="h-4 w-4" />
        </Button>
      </div>

      {/* Status Indicators */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          {isRecording && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Mic className="w-3 h-3 text-red-400" />
                <span className="text-red-400">Recording</span>
              </div>
              {showAudioLevel && (
                <div className="flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-orange-400" />
                  <div className="w-16 h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-100",
                        audioLevel > 0.7 ? "bg-red-500" : 
                        audioLevel > 0.4 ? "bg-yellow-500" : "bg-green-500"
                      )}
                      style={{ width: `${audioLevel * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          
          {isTranscribing && (
            <div className="flex items-center gap-2">
              <Loader2 className="w-3 h-3 text-orange-400 animate-spin" />
              <span className="text-orange-400">Transcribing audio...</span>
            </div>
          )}
          
          {!isRecording && !isTranscribing && (
            <div className="flex items-center gap-2">
              <span className="text-gray-400">Ready to record</span>
            </div>
          )}
        </div>

        {autoSubmit && (
          <Badge variant="outline" className="bg-green-500/20 text-green-300 border-green-500/30">
            Auto-submit enabled
          </Badge>
        )}
      </div>
    </div>
  );
};

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Copy, 
  CheckCircle,
  User,
  Bot,
  Clock,
  Mic,
  MicOff
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  type: 'user' | 'ai';
  message: string;
  time: string;
  audioUrl?: string;
  isPlaying?: boolean;
  onPlayAudio?: () => void;
  onStopAudio?: () => void;
  onCopyMessage?: () => void;
  isLoading?: boolean;
  showTyping?: boolean;
  metadata?: {
    questionType?: string;
    difficulty?: string;
    category?: string;
    score?: number;
  };
}

export const ChatMessage = ({
  type,
  message,
  time,
  audioUrl,
  isPlaying = false,
  onPlayAudio,
  onStopAudio,
  onCopyMessage,
  isLoading = false,
  showTyping = false,
  metadata,
}: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopyMessage?.();
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const formatMessage = (text: string) => {
    // Split by double newlines to create paragraphs
    const paragraphs = text.split('\n\n');
    return paragraphs.map((paragraph, index) => (
      <p key={index} className="mb-3 last:mb-0 leading-relaxed">
        {paragraph.split('\n').map((line, lineIndex) => (
          <span key={lineIndex}>
            {line}
            {lineIndex < paragraph.split('\n').length - 1 && <br />}
          </span>
        ))}
      </p>
    ));
  };

  const renderTypingIndicator = () => (
    <div className="flex items-center space-x-1">
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
      <span className="text-xs text-orange-300 ml-2">AI is typing...</span>
    </div>
  );

  const renderMetadata = () => {
    if (!metadata || type === 'user') return null;

    return (
      <div className="mt-3 pt-3 border-t border-orange-500/20">
        <div className="flex flex-wrap gap-2 text-xs">
          {metadata.questionType && (
            <span className="px-2 py-1 bg-orange-500/20 text-orange-300 rounded-full">
              {metadata.questionType}
            </span>
          )}
          {metadata.difficulty && (
            <span className={cn(
              "px-2 py-1 rounded-full",
              metadata.difficulty === 'easy' && "bg-green-500/20 text-green-300",
              metadata.difficulty === 'medium' && "bg-yellow-500/20 text-yellow-300",
              metadata.difficulty === 'hard' && "bg-red-500/20 text-red-300"
            )}>
              {metadata.difficulty}
            </span>
          )}
          {metadata.category && (
            <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full">
              {metadata.category}
            </span>
          )}
          {metadata.score && (
            <span className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded-full">
              Score: {metadata.score}/5
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div 
      className={cn(
        "flex w-full mb-6",
        type === 'user' ? 'justify-end' : 'justify-start'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={cn(
        "flex max-w-4xl gap-3",
        type === 'user' ? 'flex-row-reverse' : 'flex-row'
      )}>
        {/* Avatar */}
        <div className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          type === 'user' 
            ? 'bg-orange-500 text-white' 
            : 'bg-gray-700 text-orange-400'
        )}>
          {type === 'user' ? (
            <User className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
        </div>

        {/* Message Content */}
        <div className="flex flex-col min-w-0 flex-1">
          <Card 
            ref={messageRef}
            className={cn(
              "relative group transition-all duration-200",
              type === 'user' 
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-400/30' 
                : 'bg-gray-800 text-white border-gray-700 hover:border-orange-500/30',
              isHovered && 'shadow-lg',
              type === 'user' && 'rounded-br-sm',
              type === 'ai' && 'rounded-bl-sm'
            )}
          >
            <div className="p-4">
              {/* Message Content */}
              <div className="prose prose-sm text-inherit max-w-none">
                {isLoading && showTyping ? (
                  renderTypingIndicator()
                ) : (
                  formatMessage(message)
                )}
              </div>

              {/* Metadata */}
              {renderMetadata()}

              {/* Action Buttons */}
              <div className={cn(
                "absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                type === 'user' && 'flex-row-reverse'
              )}>
                {/* Audio Controls */}
                {audioUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={isPlaying ? onStopAudio : onPlayAudio}
                    className="h-6 w-6 p-0 hover:bg-white/20"
                  >
                    {isPlaying ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                  </Button>
                )}

                {/* Copy Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-6 w-6 p-0 hover:bg-white/20"
                >
                  {copied ? (
                    <CheckCircle className="h-3 w-3 text-green-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              </div>
            </div>
          </Card>

          {/* Timestamp and Status */}
          <div className={cn(
            "flex items-center gap-2 mt-2 text-xs",
            type === 'user' ? 'justify-end' : 'justify-start'
          )}>
            <Clock className="w-3 h-3 text-gray-500" />
            <span className="text-gray-500">{time}</span>
            
            {type === 'ai' && isLoading && (
              <>
                <Mic className="w-3 h-3 text-orange-400 animate-pulse" />
                <span className="text-orange-400">Processing...</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

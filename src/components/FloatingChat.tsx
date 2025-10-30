import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Brain, Sparkles, Zap, Cpu, Activity, RefreshCw, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { karyaHireChatAPI, type ChatMessage, type ChatResponse } from '@/api/chat-api';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  userType?: 'job_seeker' | 'recruiter' | 'general';
  suggestions?: string[];
}

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m KaryaBot assistant. I can help you with job searching, career development, resume optimization, interview preparation, and more. How can I assist you today?',
      sender: 'bot',
      timestamp: new Date(),
      userType: 'general',
      suggestions: [
        'How do I create an account?',
        'How do I upload my resume?',
        'How do I search for jobs?',
        'How do I contact support?'
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [userType, setUserType] = useState<'job_seeker' | 'recruiter' | 'general'>('general');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    messagesContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isNearTop = scrollTop < 100;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;
      
      setShowScrollTop(isNearTop && scrollHeight > clientHeight);
      setShowScrollIndicator(!isNearBottom && scrollHeight > clientHeight);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Initialize chat system and test connection
  useEffect(() => {
    const initializeChat = async () => {
      try {
        const connected = await karyaHireChatAPI.testConnection();
        setIsConnected(connected);
        
        if (connected) {
          // Connection established successfully
          console.log('Connected to KaryaHire Chat API');
        }
      } catch (error) {
        console.error('Failed to initialize chat:', error);
        setIsConnected(false);
      }
    };

    initializeChat();
  }, [userType]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date(),
      userType: userType
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      // Send message to KaryaHire Chat API
      const response: ChatResponse = await karyaHireChatAPI.sendMessage(currentMessage, userType);
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: response.response,
        sender: 'bot',
        timestamp: new Date(response.timestamp),
        userType: userType,
        suggestions: response.suggestions || []
      };
      
      setMessages(prev => [...prev, botResponse]);
      
    } catch (error) {
      console.error('Chat API Error:', error);
      
      // Fallback response
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "I apologize, but I'm having trouble connecting to the KaryaBot service right now. Please try again in a moment, or contact our support team for immediate assistance.",
        sender: 'bot',
        timestamp: new Date(),
        userType: userType,
        suggestions: [
          'Try again in a moment',
          'Contact support',
          'Check your connection'
        ]
      };
      
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle suggestion clicks
  const handleSuggestionClick = async (suggestion: string) => {
    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      text: suggestion,
      sender: 'user',
      timestamp: new Date(),
      userType: userType
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Send suggestion to API
      const response: ChatResponse = await karyaHireChatAPI.sendMessage(suggestion, userType);
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: response.response,
        sender: 'bot',
        timestamp: new Date(response.timestamp),
        userType: userType,
        suggestions: response.suggestions || []
      };
      
      setMessages(prev => [...prev, botResponse]);
      
    } catch (error) {
      console.error('Suggestion API Error:', error);
      
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "I understand your question. Let me help you with that.",
        sender: 'bot',
        timestamp: new Date(),
        userType: userType,
        suggestions: []
      };
      
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  // Clear chat history
  const handleClearHistory = async () => {
    try {
      await karyaHireChatAPI.clearHistory();
      setMessages([{
        id: '1',
        text: 'Hello! I\'m KaryaBot assistant. I can help you with job searching, career development, resume optimization, interview preparation, and more. How can I assist you today?',
        sender: 'bot',
        timestamp: new Date(),
        userType: userType,
        suggestions: [
          'How do I create an account?',
          'How do I upload my resume?',
          'How do I search for jobs?',
          'How do I contact support?'
        ]
      }]);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  // Switch user type
  const handleUserTypeChange = (newUserType: 'job_seeker' | 'recruiter' | 'general') => {
    setUserType(newUserType);
    console.log(`Switched to ${newUserType} mode`);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' && e.ctrlKey) {
      e.preventDefault();
      scrollToTop();
    } else if (e.key === 'ArrowDown' && e.ctrlKey) {
      e.preventDefault();
      scrollToBottom();
    }
  };

  const handleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          {/* KaryaHire Orange Animation Rings */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500/30 via-orange-600/20 to-orange-400/30 animate-ping"></div>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-400/20 via-orange-500/15 to-orange-300/20 animate-pulse"></div>
          <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-orange-500/15 via-orange-600/10 to-orange-400/15 animate-spin" style={{ animationDuration: '8s' }}></div>
          
          {/* KaryaHire Circuit Pattern Overlay */}
          <div className="absolute inset-0 rounded-full opacity-25">
            <div className="absolute top-2 left-2 w-1 h-1 bg-orange-400 rounded-full animate-pulse"></div>
            <div className="absolute top-4 right-3 w-1 h-1 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-3 left-4 w-1 h-1 bg-orange-300 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-2 right-2 w-1 h-1 bg-orange-600 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          </div>
          
          <Button
            onClick={() => setIsOpen(!isOpen)}
            className="relative w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 hover:scale-105 border-2 border-orange-400/30 backdrop-blur-sm"
          >
            {isOpen ? (
              <X className="h-7 w-7 text-white drop-shadow-lg" />
            ) : (
              <div className="relative">
                {/* KaryaBot Image */}
                <img 
                  src="/ai.png" 
                  alt="KaryaBot" 
                  className="h-8 w-8 object-contain filter brightness-0 invert drop-shadow-lg animate-pulse"
                />
                
                {/* KaryaBot Activity Indicators */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white animate-pulse shadow-lg"></div>
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-gradient-to-r from-orange-300 to-orange-500 rounded-full animate-bounce"></div>
                
                {/* Sparkle Effects */}
                <Sparkles className="absolute -top-2 -left-2 h-3 w-3 text-yellow-300 animate-ping" />
                <Zap className="absolute -bottom-2 -right-2 h-3 w-3 text-orange-200 animate-pulse" />
              </div>
            )}
          </Button>
        </div>
      </div>

      {/* Chat Popup */}
      {isOpen && (
        <div className={`fixed bottom-28 right-6 z-50 w-96 transition-all duration-300 ease-in-out ${
          isMinimized ? 'h-16' : 'h-[500px]'
        } bg-gradient-to-br from-background via-card to-background backdrop-blur-xl rounded-2xl shadow-2xl border border-orange-500/30 overflow-hidden`}>
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 p-4 text-white relative overflow-hidden">
            {/* KaryaHire Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-2 left-4 w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <div className="absolute top-6 right-6 w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute bottom-4 left-8 w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-2 right-4 w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '1.5s' }}></div>
            </div>
            
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {/* KaryaBot Image with Circuit Effects */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-sm border border-white/30 flex items-center justify-center">
                    <img 
                      src="/ai.png" 
                      alt="KaryaBot" 
                      className="w-6 h-6 object-contain filter brightness-0 invert drop-shadow-lg animate-pulse"
                    />
                  </div>
                  
                  {/* KaryaBot Activity Indicators */}
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white animate-pulse shadow-lg flex items-center justify-center">
                    <Activity className="w-2 h-2 text-white" />
                  </div>
                  
                  {/* Circuit Connections */}
                  <div className="absolute -top-1 -left-1 w-2 h-2 bg-orange-300 rounded-full animate-ping"></div>
                  <div className="absolute -top-2 -right-2 w-1.5 h-1.5 bg-orange-200 rounded-full animate-bounce"></div>
                </div>
                <div>
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    KaryaHire
                    <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                  </h3>
                  <p className="text-xs text-orange-100 flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* User Type Selector */}
                <div className="flex items-center gap-1 bg-white/10 rounded-lg p-1">
                  <button
                    onClick={() => handleUserTypeChange('job_seeker')}
                    className={`px-2 py-1 text-xs rounded transition-all duration-200 ${
                      userType === 'job_seeker' 
                        ? 'bg-orange-400 text-white shadow-lg' 
                        : 'text-orange-100 hover:bg-white/20'
                    }`}
                  >
                    👤
                  </button>
                  <button
                    onClick={() => handleUserTypeChange('recruiter')}
                    className={`px-2 py-1 text-xs rounded transition-all duration-200 ${
                      userType === 'recruiter' 
                        ? 'bg-orange-500 text-white shadow-lg' 
                        : 'text-orange-100 hover:bg-white/20'
                    }`}
                  >
                    🏢
                  </button>
                  <button
                    onClick={() => handleUserTypeChange('general')}
                    className={`px-2 py-1 text-xs rounded transition-all duration-200 ${
                      userType === 'general' 
                        ? 'bg-orange-600 text-white shadow-lg' 
                        : 'text-orange-100 hover:bg-white/20'
                    }`}
                  >
                    ⚙️
                  </button>
                </div>
                
                <Button
                  onClick={handleClearHistory}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 p-1 h-8 w-8 rounded-lg transition-all duration-200"
                  title="Clear Chat History"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
                
                <Button
                  onClick={handleMinimize}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 p-1 h-8 w-8 rounded-lg transition-all duration-200"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 p-1 h-8 w-8 rounded-lg transition-all duration-200"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Container */}
              <div 
                ref={messagesContainerRef}
                className="h-80 overflow-y-auto overflow-x-hidden p-4 space-y-4 bg-gradient-to-b from-card/50 to-background/50 backdrop-blur-sm ai-scrollbar scroll-smooth relative"
                onKeyDown={handleKeyDown}
                tabIndex={0}
              >
                {/* Scroll to Top Button */}
                {showScrollTop && (
                  <div className="absolute top-2 right-2 z-10">
                    <Button
                      onClick={scrollToTop}
                      size="sm"
                      className="w-8 h-8 rounded-full bg-orange-500/80 hover:bg-orange-600/80 text-white shadow-lg backdrop-blur-sm"
                    >
                      ↑
                    </Button>
                  </div>
                )}

                {/* Scroll to Bottom Button */}
                {showScrollIndicator && (
                  <div className="absolute bottom-2 right-2 z-10">
                    <Button
                      onClick={scrollToBottom}
                      size="sm"
                      className="w-8 h-8 rounded-full bg-orange-500/80 hover:bg-orange-600/80 text-white shadow-lg backdrop-blur-sm animate-bounce"
                    >
                      ↓
                    </Button>
                  </div>
                )}

                {/* Scroll Indicator Bar */}
                {showScrollIndicator && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500/30 to-transparent"></div>
                )}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                  >
                    <div
                      className={`max-w-[85%] p-4 rounded-2xl shadow-lg backdrop-blur-sm ${
                        message.sender === 'user'
                          ? 'bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white rounded-br-md border border-orange-400/30'
                          : 'bg-gradient-to-br from-card/90 to-muted/90 text-card-foreground rounded-bl-md border border-border/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {message.sender === 'bot' && (
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-500/30 to-orange-600/30 flex items-center justify-center flex-shrink-0 mt-0.5 border border-orange-400/20">
                            <img 
                              src="/ai.png" 
                              alt="KaryaBot" 
                              className="w-3 h-3 object-contain filter brightness-0 invert animate-pulse"
                            />
                          </div>
                        )}
                        {message.sender === 'user' && (
                          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5 border border-white/30">
                            <User className="h-3 w-3 text-white" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed">{message.text}</p>
                          
                          {/* Inline Suggestion Buttons */}
                          {message.suggestions && message.suggestions.length > 0 && message.sender === 'bot' && (
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="w-3 h-3 text-orange-400" />
                                <span className="text-xs text-orange-300 font-medium">Quick Actions:</span>
                              </div>
                              <div className="grid grid-cols-1 gap-2">
                                {message.suggestions.slice(0, 3).map((suggestion, index) => (
                                  <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className="text-left p-2 bg-gradient-to-r from-orange-500/20 to-orange-600/20 hover:from-orange-500/30 hover:to-orange-600/30 text-orange-100 hover:text-white rounded-lg transition-all duration-200 text-xs border border-orange-400/30 hover:border-orange-400/50 backdrop-blur-sm"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse"></div>
                                      {suggestion}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <p className="text-xs opacity-70 mt-2 flex items-center gap-1">
                            {message.sender === 'bot' && (
                              <>
                                <Cpu className="w-3 h-3 text-orange-300" />
                                <span>KaryaBot Processing</span>
                              </>
                            )}
                            {message.sender === 'user' && (
                              <>
                                <User className="w-3 h-3 text-white/70" />
                                <span>You</span>
                              </>
                            )}
                            <span className="ml-auto">
                              {message.timestamp.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start animate-fadeIn">
                    <div className="bg-gradient-to-br from-card/90 to-muted/90 text-card-foreground p-4 rounded-2xl rounded-bl-md max-w-[85%] border border-border/50 backdrop-blur-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-500/30 to-orange-600/30 flex items-center justify-center border border-orange-400/20">
                          <img 
                            src="/ai.png" 
                            alt="KaryaBot" 
                            className="w-3 h-3 object-contain filter brightness-0 invert animate-pulse"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">KaryaBot is thinking</span>
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>


              {/* Input Area */}
              <div className="p-4 bg-gradient-to-r from-background/95 to-card/95 backdrop-blur-xl border-t border-border/50">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything about your career..."
                      className="w-full px-4 py-3 bg-gradient-to-r from-input to-muted text-foreground placeholder-muted-foreground border border-input-border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all duration-200 text-sm backdrop-blur-sm shadow-lg"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-orange-500/50 rounded-full animate-pulse"></div>
                        <div className="w-1.5 h-1.5 bg-orange-600/50 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                        <div className="w-1 h-1 bg-orange-700/50 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isTyping}
                    className="px-4 py-3 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-orange-500/25 transition-all duration-200 border border-orange-400/30"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
            
              </div>
            </>
          )}
        </div>
      )}

      {/* Custom CSS for KaryaBot-powered animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes neuralPulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.1);
          }
        }
        
        @keyframes circuitFlow {
          0% {
            transform: translateX(-10px);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateX(10px);
            opacity: 0;
          }
        }
        
        @keyframes aiGlow {
          0%, 100% {
            box-shadow: 0 0 5px rgba(249, 115, 22, 0.3);
          }
          50% {
            box-shadow: 0 0 20px rgba(249, 115, 22, 0.6), 0 0 30px rgba(234, 88, 12, 0.4);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-neural-pulse {
          animation: neuralPulse 2s ease-in-out infinite;
        }
        
        .animate-circuit-flow {
          animation: circuitFlow 3s ease-in-out infinite;
        }
        
        .animate-ai-glow {
          animation: aiGlow 2s ease-in-out infinite;
        }
        
        /* Enhanced KaryaHire scrollbar */
        .ai-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .ai-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.2);
          border-radius: 4px;
          margin: 4px 0;
        }
        
        .ai-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(45deg, #f97316, #ea580c, #dc2626);
          border-radius: 4px;
          border: 1px solid rgba(249, 115, 22, 0.3);
        }
        
        .ai-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(45deg, #ea580c, #dc2626, #b91c1c);
          border: 1px solid rgba(249, 115, 22, 0.5);
        }
        
        .ai-scrollbar::-webkit-scrollbar-corner {
          background: transparent;
        }
        
        /* Firefox scrollbar */
        .ai-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #f97316 rgba(30, 41, 59, 0.2);
        }
      `}</style>
    </>
  );
};

export default FloatingChat;

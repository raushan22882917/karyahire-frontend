import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Send, 
  MessageCircle, 
  Loader2,
  RefreshCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  CheckCircle,
  AlertCircle,
  Settings,
  Brain,
  Headphones,
  Monitor,
  Smartphone
} from "lucide-react";
import { useVoiceChatHR } from "@/hooks/useVoiceChatHR";
import { useHRRoundAPI } from "@/hooks/useHRRoundAPI";
import { ChatMessage } from "@/components/ChatMessage";
import { SmartPrompts } from "@/components/SmartPrompts";
import { HRRoundSelector } from "@/components/HRRoundSelector";
import { MixedQuestionsGenerator } from "@/components/MixedQuestionsGenerator";
import { RealTimeVoiceInput } from "@/components/RealTimeVoiceInput";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

interface ChatMessageData {
  type: "user" | "ai";
  message: string;
  time: string;
  audioUrl?: string;
  isLoading?: boolean;
  showTyping?: boolean;
  metadata?: {
    questionType?: string;
    difficulty?: string;
    category?: string;
    score?: number;
  };
}

interface CompanyPosition {
  companyName: string;
  position: string;
  language: string;
  roleLevel: string;
  interviewerName: string;
  interviewerEmail: string;
}

interface InterviewSettings {
  voiceMode: 'text_only' | 'voice_only' | 'hybrid';
  voiceModel: string;
  autoPlayAudio: boolean;
  showSmartPrompts: boolean;
}

const Mentor = () => {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessageData[]>([]);
  const [companyPosition, setCompanyPosition] = useState<CompanyPosition>({
    companyName: "",
    position: "",
    language: "English",
    roleLevel: "Mid-Level",
    interviewerName: "",
    interviewerEmail: ""
  });
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [apiStatus, setApiStatus] = useState<'healthy' | 'unhealthy' | 'checking' | 'deployment_required'>('checking');
  const [interviewSettings, setInterviewSettings] = useState<InterviewSettings>({
    voiceMode: 'hybrid',
    voiceModel: 'alloy',
    autoPlayAudio: true,
    showSmartPrompts: true
  });
  const [selectedPrompts, setSelectedPrompts] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  
  // New state for HR round selection flow
  const [currentStep, setCurrentStep] = useState<'setup' | 'roundSelection' | 'questions' | 'chat'>('setup');
  const [selectedRounds, setSelectedRounds] = useState<string[]>([]);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  const {
    isRecording,
    isTranscribing,
    isSynthesizing,
    audioBlob,
    audioUrl,
    transcription,
    error: voiceError,
    startRecording,
    stopRecording,
    transcribeAudioHR,
    synthesizeSpeechHR,
    clearAudio,
    clearError: clearVoiceError,
    currentAudio: voiceCurrentAudio,
    stopCurrentAudio,
  } = useVoiceChatHR();

  const {
    isLoading,
    error: apiError,
    sessionId,
    currentSession,
    questions,
    voiceModels,
    hrRounds,
    createInterview,
    createVoiceInterview,
    generateQuestions,
    getSupportedVoiceModels,
    getHRRoundsOverview,
    healthCheck,
    clearError: clearApiError,
  } = useHRRoundAPI();

  // Auto-scroll to bottom when chat updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Health check on component mount
  useEffect(() => {
    const checkHealth = async () => {
      setApiStatus('checking');
      const result = await healthCheck();
      
      if (result.success) {
        if (result.data?.status === 'deployment_required') {
          setApiStatus('deployment_required');
        } else if (result.data?.status === 'healthy') {
          setApiStatus('healthy');
        } else {
          setApiStatus('unhealthy');
        }
      } else {
        setApiStatus('unhealthy');
      }
    };
    checkHealth();
  }, [healthCheck]);

  // Load voice models and HR rounds on mount
  useEffect(() => {
    getSupportedVoiceModels();
    getHRRoundsOverview();
  }, [getSupportedVoiceModels, getHRRoundsOverview]);

  // Handle transcription when audio is recorded
  useEffect(() => {
    if (audioBlob && !isTranscribing && sessionId) {
      transcribeAudioHR(sessionId);
    }
  }, [audioBlob, isTranscribing, transcribeAudioHR, sessionId]);

  // Handle transcription result
  useEffect(() => {
    if (transcription && !isTranscribing) {
      setMessage(transcription);
      clearAudio();
    }
  }, [transcription, isTranscribing, clearAudio]);

  const handleSetupComplete = async () => {
    if (companyPosition.companyName.trim() && companyPosition.position.trim()) {
      setIsSetupComplete(true);
      setCurrentStep('roundSelection');
    }
  };

  const handleRoundsSelected = (rounds: string[]) => {
    setSelectedRounds(rounds);
  };

  const handleContinueToQuestions = () => {
    setCurrentStep('questions');
  };

  const handleQuestionsGenerated = (questions: any[]) => {
    setGeneratedQuestions(questions);
    setCurrentStep('chat');
    
    // Add welcome message with selected rounds info
    const roundsText = selectedRounds.map(round => {
      const names: Record<string, string> = {
        initial_screening: 'Initial HR Screening',
        personal_hr: 'Personal HR Round',
        behavioral_hr: 'Behavioral HR Round',
        negotiation: 'Negotiation Round',
        final_leadership: 'Final HR/Leadership Round'
      };
      return names[round];
    }).join(', ');

    const welcomeMessage: ChatMessageData = {
      type: "ai",
      message: `Welcome! I'm your AI HR Interview Preparation Assistant for ${companyPosition.companyName} - ${companyPosition.position} role. 

I've prepared mixed questions from your selected HR rounds: ${roundsText}. 

You can practice with these questions, and I'll provide feedback on your responses. You can type or use voice to communicate with me in ${companyPosition.language}. 

Let's start with your first question!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      metadata: {
        questionType: "Introduction",
        difficulty: "easy",
        category: "General"
      }
    };
    setChatHistory([welcomeMessage]);
  };

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const newUserMessage: ChatMessageData = {
      type: "user",
      message: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, newUserMessage]);
    setMessage("");
    setIsTyping(true);
    
    try {
      // If we have generated questions, provide feedback or ask the next question
      if (generatedQuestions.length > 0) {
        setIsTyping(false);
        
        // Simulate AI feedback or next question
        const nextQuestionIndex = Math.min(currentQuestionIndex + 1, generatedQuestions.length - 1);
        const nextQuestion = generatedQuestions[nextQuestionIndex];
        
        if (nextQuestionIndex === currentQuestionIndex) {
          // All questions answered, provide summary
          const summaryMessage: ChatMessageData = {
            type: "ai",
            message: `Great job! You've completed all the questions from your selected HR rounds. 

Here's a summary of your practice session:
- Total questions answered: ${generatedQuestions.length}
- Rounds covered: ${selectedRounds.map(r => {
              const names: Record<string, string> = {
                initial_screening: 'Initial HR Screening',
                personal_hr: 'Personal HR Round',
                behavioral_hr: 'Behavioral HR Round',
                negotiation: 'Negotiation Round',
                final_leadership: 'Final HR/Leadership Round'
              };
              return names[r];
            }).join(', ')}

Would you like to practice more questions or start a new session?`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            metadata: {
              questionType: "Summary",
              difficulty: "easy",
              category: "General"
            }
          };
          setChatHistory(prev => [...prev, summaryMessage]);
        } else {
          // Ask next question
          const nextQuestionMessage: ChatMessageData = {
            type: "ai",
            message: `Good response! Now let's move to the next question:

**Question ${nextQuestionIndex + 1}:**
${nextQuestion.question_text}

${nextQuestion.expected_answer ? `\n*Hint: Think about ${nextQuestion.expected_answer.split(' ').slice(0, 10).join(' ')}...*` : ''}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            metadata: {
              questionType: nextQuestion.question_type,
              difficulty: nextQuestion.difficulty_level,
              category: nextQuestion.category,
              score: Math.floor(Math.random() * 5) + 1
            }
          };
          setChatHistory(prev => [...prev, nextQuestionMessage]);
          setCurrentQuestionIndex(nextQuestionIndex);
        }

        // Auto-play audio if enabled
        if (interviewSettings.autoPlayAudio && interviewSettings.voiceMode !== 'text_only') {
          const lastMessage = chatHistory[chatHistory.length - 1];
          if (lastMessage) {
            await synthesizeSpeechHR(lastMessage.message, interviewSettings.voiceModel);
          }
        }
      } else {
        // Fallback to general response
        setIsTyping(false);
        const aiResponse: ChatMessageData = {
          type: "ai",
          message: "I understand your response. Let me provide you with some guidance on that topic.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          metadata: {
            questionType: "General",
            difficulty: "medium",
            category: "Feedback"
          }
        };
        setChatHistory(prev => [...prev, aiResponse]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      
      const errorResponse: ChatMessageData = {
        type: "ai",
        message: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, errorResponse]);
    }
  };

  const handleVoiceInput = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handlePromptSelect = (prompt: string) => {
    setMessage(prompt);
    if (!selectedPrompts.includes(prompt)) {
      setSelectedPrompts(prev => [...prev, prompt]);
    }
  };

  const handlePlayAudio = async (text: string) => {
    if (interviewSettings.voiceMode !== 'text_only') {
      await synthesizeSpeechHR(text, interviewSettings.voiceModel);
    }
  };

  const handleStopAudio = () => {
    stopCurrentAudio();
  };

  const handleCopyMessage = (message: string) => {
    navigator.clipboard.writeText(message);
  };

  const clearChat = () => {
    setChatHistory([]);
    setIsSetupComplete(false);
    setSelectedPrompts([]);
    setCurrentStep('setup');
    setSelectedRounds([]);
    setGeneratedQuestions([]);
    setCurrentQuestionIndex(0);
    setCompanyPosition({
      companyName: "",
      position: "",
      language: "English",
      roleLevel: "Mid-Level",
      interviewerName: "",
      interviewerEmail: ""
    });
    stopCurrentAudio();
  };

  const handleMessageChange = (newMessage: string) => {
    setMessage(newMessage);
  };

  const handleAutoSubmit = () => {
    if (message.trim()) {
      handleSendMessage();
    }
  };


  // Render different steps based on currentStep
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'setup':
        return (
          <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <Navigation />
            <main className="flex-1 flex flex-col p-4 md:p-6">
              <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col justify-center">
            <Card className="border border-orange-500/20 bg-gray-900">
              <CardHeader className="border-b border-orange-500/20 py-4">
                <CardTitle className="text-lg font-semibold text-white">HR Interview Preparation Setup</CardTitle>
                <CardDescription className="text-sm text-orange-300">
                  Let's get started with your interview preparation
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* API Status Indicator */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-800">
                  <div className={`w-3 h-3 rounded-full ${
                    apiStatus === 'healthy' ? 'bg-green-500' : 
                    apiStatus === 'deployment_required' ? 'bg-yellow-500' :
                    apiStatus === 'unhealthy' ? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-sm text-white">
                    API Status: {
                      apiStatus === 'healthy' ? 'Connected' : 
                      apiStatus === 'deployment_required' ? 'Deployment Required' :
                      apiStatus === 'unhealthy' ? 'Disconnected' : 'Checking...'
                    }
                  </span>
                </div>

                {apiStatus === 'deployment_required' && (
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                    <p className="text-sm text-yellow-300">
                      ⚠️ Edge Functions need to be deployed. Please deploy the functions in your Supabase dashboard.
                    </p>
                    <a 
                      href="https://supabase.com/dashboard/project/tnfzlauhtemjcdhuakum/functions" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-yellow-400 hover:text-yellow-300 underline mt-2 inline-block"
                    >
                      Go to Supabase Dashboard →
                    </a>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="company" className="text-white">Company Name *</Label>
                      <Input
                        id="company"
                        value={companyPosition.companyName}
                        onChange={(e) => setCompanyPosition(prev => ({ ...prev, companyName: e.target.value }))}
                        placeholder="e.g., Google, Microsoft, Amazon"
                        className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="position" className="text-white">Position/Role *</Label>
                      <Input
                        id="position"
                        value={companyPosition.position}
                        onChange={(e) => setCompanyPosition(prev => ({ ...prev, position: e.target.value }))}
                        placeholder="e.g., Software Engineer, Product Manager"
                        className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="language" className="text-white">Preferred Language</Label>
                      <Select
                        value={companyPosition.language}
                        onValueChange={(value) => setCompanyPosition(prev => ({ ...prev, language: value }))}
                      >
                        <SelectTrigger className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 text-white border-orange-500/30">
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Hindi">Hindi</SelectItem>
                          <SelectItem value="Spanish">Spanish</SelectItem>
                          <SelectItem value="French">French</SelectItem>
                          <SelectItem value="German">German</SelectItem>
                          <SelectItem value="Chinese">Chinese</SelectItem>
                          <SelectItem value="Japanese">Japanese</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="roleLevel" className="text-white">Role Level</Label>
                      <Select
                        value={companyPosition.roleLevel}
                        onValueChange={(value) => setCompanyPosition(prev => ({ ...prev, roleLevel: value }))}
                      >
                        <SelectTrigger className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 text-white border-orange-500/30">
                          <SelectItem value="Junior">Junior</SelectItem>
                          <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                          <SelectItem value="Senior">Senior</SelectItem>
                          <SelectItem value="Lead">Lead</SelectItem>
                          <SelectItem value="Manager">Manager</SelectItem>
                          <SelectItem value="Director">Director</SelectItem>
                          <SelectItem value="Executive">Executive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="interviewerName" className="text-white">Interviewer Name</Label>
                      <Input
                        id="interviewerName"
                        value={companyPosition.interviewerName}
                        onChange={(e) => setCompanyPosition(prev => ({ ...prev, interviewerName: e.target.value }))}
                        placeholder="e.g., Sarah Johnson"
                        className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="interviewerEmail" className="text-white">Interviewer Email</Label>
                      <Input
                        id="interviewerEmail"
                        type="email"
                        value={companyPosition.interviewerEmail}
                        onChange={(e) => setCompanyPosition(prev => ({ ...prev, interviewerEmail: e.target.value }))}
                        placeholder="e.g., sarah@company.com"
                        className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500"
                      />
                    </div>
                  </div>

                  {/* Interview Settings */}
                  <div className="space-y-3 pt-4 border-t border-orange-500/20">
                    <div className="flex items-center gap-2">
                      <Settings className="w-4 h-4 text-orange-400" />
                      <Label className="text-white font-medium">Interview Settings</Label>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="voiceMode" className="text-white">Voice Mode</Label>
                        <Select
                          value={interviewSettings.voiceMode}
                          onValueChange={(value: 'text_only' | 'voice_only' | 'hybrid') => 
                            setInterviewSettings(prev => ({ ...prev, voiceMode: value }))
                          }
                        >
                          <SelectTrigger className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 text-white border-orange-500/30">
                            <SelectItem value="text_only">
                              <div className="flex items-center gap-2">
                                <Monitor className="w-4 h-4" />
                                Text Only
                              </div>
                            </SelectItem>
                            <SelectItem value="voice_only">
                              <div className="flex items-center gap-2">
                                <Headphones className="w-4 h-4" />
                                Voice Only
                              </div>
                            </SelectItem>
                            <SelectItem value="hybrid">
                              <div className="flex items-center gap-2">
                                <Brain className="w-4 h-4" />
                                Hybrid
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="voiceModel" className="text-white">Voice Model</Label>
                        <Select
                          value={interviewSettings.voiceModel}
                          onValueChange={(value) => setInterviewSettings(prev => ({ ...prev, voiceModel: value }))}
                          disabled={interviewSettings.voiceMode === 'text_only'}
                        >
                          <SelectTrigger className="mt-2 bg-gray-800 text-white border-orange-500/30 focus-visible:ring-orange-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 text-white border-orange-500/30">
                            <SelectItem value="alloy">Alloy - Professional</SelectItem>
                            <SelectItem value="echo">Echo - Friendly</SelectItem>
                            <SelectItem value="fable">Fable - Engaging</SelectItem>
                            <SelectItem value="onyx">Onyx - Authoritative</SelectItem>
                            <SelectItem value="nova">Nova - Energetic</SelectItem>
                            <SelectItem value="shimmer">Shimmer - Gentle</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={interviewSettings.autoPlayAudio}
                          onChange={(e) => setInterviewSettings(prev => ({ ...prev, autoPlayAudio: e.target.checked }))}
                          className="rounded border-orange-500/30 bg-gray-800 text-orange-500 focus:ring-orange-500"
                          disabled={interviewSettings.voiceMode === 'text_only'}
                        />
                        <span className="text-white text-sm">Auto-play audio responses</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                <Button
                  onClick={handleSetupComplete}
                  disabled={!companyPosition.companyName.trim() || !companyPosition.position.trim() || apiStatus === 'unhealthy'}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white disabled:bg-gray-600"
                >
                  Continue to HR Round Selection
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
        );

      case 'roundSelection':
        return (
          <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <Navigation />
            <main className="flex-1 flex flex-col p-4 md:p-6">
              <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col">
                <HRRoundSelector
                  onRoundsSelected={handleRoundsSelected}
                  onContinue={handleContinueToQuestions}
                />
              </div>
            </main>
            <Footer />
          </div>
        );

      case 'questions':
        return (
          <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <Navigation />
            <main className="flex-1 flex flex-col p-4 md:p-6">
              <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col">
                <MixedQuestionsGenerator
                  selectedRounds={selectedRounds}
                  companyName={companyPosition.companyName}
                  position={companyPosition.position}
                  roleLevel={companyPosition.roleLevel}
                  onQuestionsGenerated={handleQuestionsGenerated}
                />
              </div>
            </main>
            <Footer />
          </div>
        );

      case 'chat':
        return (
          <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <Navigation />
            <main className="flex-1 flex flex-col p-4 md:p-6">
              <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col">
                <Card className="border border-orange-500/20 bg-gray-900 h-full flex flex-col">
            <CardHeader className="border-b border-orange-500/20 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-white">
                    HR Interview Prep - {companyPosition.companyName}
                  </CardTitle>
                  <CardDescription className="text-sm text-orange-300">
                    Position: {companyPosition.position} | Language: {companyPosition.language}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-orange-300 border-orange-500/30">
                    {interviewSettings.voiceMode === 'text_only' ? 'Text Only' : 
                     interviewSettings.voiceMode === 'voice_only' ? 'Voice Only' : 'Hybrid'}
                  </Badge>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setInterviewSettings(prev => ({ ...prev, autoPlayAudio: !prev.autoPlayAudio }))}
                    className="text-orange-300 hover:bg-gray-800/50 hover:text-white"
                    disabled={interviewSettings.voiceMode === 'text_only'}
                  >
                    {interviewSettings.autoPlayAudio ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-orange-300 hover:bg-gray-800/50 hover:text-white"
                    onClick={clearChat}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    New Chat
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 flex flex-col h-[calc(100vh-250px)]">
              <ScrollArea className="flex-1">
                <div 
                  ref={chatContainerRef}
                  className="p-4 space-y-4 min-h-full"
                >
                  <div className="space-y-6">
                    {chatHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-orange-300">
                        <div className="bg-orange-500/10 p-4 rounded-full mb-4">
                          <MessageCircle className="h-8 w-8 text-orange-500" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">Ready for HR Interview Prep!</h3>
                        <p className="max-w-md text-sm text-orange-300 mb-8">
                          Ask me anything about your HR interview preparation for {companyPosition.companyName} - {companyPosition.position} role.
                        </p>
                        
                        {interviewSettings.showSmartPrompts && (
                          <div className="w-full max-w-4xl">
                            <SmartPrompts
                              companyName={companyPosition.companyName}
                              position={companyPosition.position}
                              onPromptSelect={handlePromptSelect}
                              selectedPrompts={selectedPrompts}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        {chatHistory.map((msg, index) => (
                          <ChatMessage
                            key={index}
                            type={msg.type}
                            message={msg.message}
                            time={msg.time}
                            audioUrl={msg.audioUrl}
                            isLoading={msg.isLoading}
                            showTyping={msg.showTyping}
                            metadata={msg.metadata}
                            onPlayAudio={() => handlePlayAudio(msg.message)}
                            onStopAudio={handleStopAudio}
                            onCopyMessage={() => handleCopyMessage(msg.message)}
                          />
                        ))}
                        
                        {isTyping && (
                          <ChatMessage
                            type="ai"
                            message=""
                            time=""
                            showTyping={true}
                            isLoading={true}
                          />
                        )}
                      </>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              </ScrollArea>
              
              <div className="border-t border-orange-500/20 p-4 bg-gray-900/90 backdrop-blur-sm">
                {(voiceError || apiError) && (
                  <div className="text-red-400 text-xs mb-2 text-center flex items-center justify-center gap-2">
                    <AlertCircle className="h-3 w-3" />
                    {voiceError || apiError}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { clearVoiceError(); clearApiError(); }}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </Button>
                  </div>
                )}
                
                <div className="text-xs text-orange-300/70 mb-2 text-center">
                  {isRecording ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      Recording...
                    </div>
                  ) : isTranscribing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                      Transcribing...
                    </div>
                  ) : isSynthesizing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      Speaking...
                    </div>
                  ) : isLoading || isTyping ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <MessageCircle className="w-3 h-3" />
                      {interviewSettings.voiceMode === 'text_only' ? 'Type your message' : 'Type or use voice to communicate'}
                    </div>
                  )}
                </div>
                
                  <RealTimeVoiceInput
                    value={message}
                    onChange={handleMessageChange}
                    onSubmit={handleSendMessage}
                    placeholder="Ask me about HR interview preparation..."
                    disabled={isLoading || isTranscribing}
                    autoSubmit={true}
                    showAudioLevel={true}
                  />
                
                <p className="mt-2 text-xs text-center text-orange-300/70">
                  AI responses are tailored for {companyPosition.companyName} - {companyPosition.position} role
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
        );

      default:
        return (
          <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
            <Navigation />
            <main className="flex-1 flex flex-col p-4 md:p-6">
              <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col justify-center">
                <Card className="border border-orange-500/20 bg-gray-900">
                  <CardContent className="p-8 text-center">
                    <h2 className="text-xl font-semibold text-white mb-4">Loading...</h2>
                    <p className="text-orange-300">Please wait while we set up your interview preparation.</p>
                  </CardContent>
                </Card>
              </div>
            </main>
            <Footer />
          </div>
        );
    }
  };

  return renderCurrentStep();
};

export default Mentor;
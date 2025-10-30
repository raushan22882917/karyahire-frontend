import React, { useState, useEffect, useRef } from 'react';
import { useAllApplications } from '@/hooks/useAllApplications';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, Bot, User, Sparkles, Loader2, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useRecruiterChat } from '@/hooks/useRecruiterChat';
import { useToast } from '@/hooks/use-toast';
import Footer from '@/components/Footer';
import { Popover } from '@/components/ui/popover';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import aiLogo from '/public/ai.png';

// No mock messages; chat will only show real messages

// Status to recruiter message mapping
const statusMessages: Record<string, string> = {
  pending: 'Your application has been received and is pending review.',
  reviewed: 'Your application has been reviewed by the recruiter.',
  interview: 'You have been invited for an interview.',
  hired: 'Congratulations! You have been hired for this position.',
  rejected: 'We regret to inform you that your application was not selected.',
};

function getStatusMessageSequence(status: string | null) {
  // Return all status messages up to the current status, in order
  const order = ['pending', 'reviewed', 'interview', 'hired', 'rejected'];
  const idx = order.indexOf(status || 'pending');
  if (idx === -1) return [statusMessages['pending']];
  // If rejected, only show up to rejected
  if (status === 'rejected') return order.slice(0, idx + 1).map(s => statusMessages[s]);
  // If hired, only show up to hired
  if (status === 'hired') return order.slice(0, idx + 1).map(s => statusMessages[s]);
  // Otherwise, show up to current status
  return order.slice(0, idx + 1).map(s => statusMessages[s]);
}

const statusOrder = ['pending', 'reviewed', 'interview', 'hired', 'rejected'];

const Chat = () => {
  const { data: applications = [], isLoading, refetch } = useAllApplications();
  const { user, userProfile } = useAuth();
  const [selectedJobId, setSelectedJobId] = useState(applications[0]?.job_id || null);
  const [input, setInput] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [rephraseLoading, setRephraseLoading] = useState(false);
  const { toast } = useToast();
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const [showStatusFlow, setShowStatusFlow] = useState(false);

  // Find the selected application
  const selectedApplication = applications.find(app => app.job_id === selectedJobId);
  const recruiterId = selectedApplication?.job_data?.recruiter_id || null;
  const candidateId = userProfile?.id || user?.id || null;

  // Recruiter-candidate chat hook
  const { messages, isLoading: isChatLoading, sendMessage } = useRecruiterChat(
    selectedJobId,
    recruiterId,
    candidateId
  );

  // Subscribe to real-time changes in applications table
  useEffect(() => {
    const channel = supabase
      .channel('applications-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications' },
        (payload) => {
          if (refetch) refetch();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedJobId]);

  const handleSend = async () => {
    if (!input.trim() || !selectedJobId || !recruiterId || !candidateId) return;
    await sendMessage({
      job_id: selectedJobId,
      recruiter_id: recruiterId,
      candidate_id: candidateId,
      sender_id: candidateId, // user is candidate
      message_type: 'text',
      content: input.trim(),
      file_name: null,
    });
    setInput('');
  };

  // KaryaBot: Suggest a professional reply to recruiter
  const handleAISuggest = async () => {
    if (!selectedApplication) return;
    setAiLoading(true);
    setAiSuggestion(null);
    try {
      const jobTitle = selectedApplication.job_data?.title || '';
      const recruiter = selectedApplication.job_data?.company || '';
      const candidate = {
        name: userProfile?.full_name || user?.email || 'Candidate',
        email: userProfile?.email || user?.email || '',
        job_title: jobTitle,
        recruiter,
        current_stage: selectedApplication.status,
        applied_date: selectedApplication.applied_at,
      };
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL || '/functions/v1'}/hiring-ai-assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_candidate_reply', candidate }),
      });
      const data = await res.json();
      if (data.insight) {
        setAiSuggestion(data.insight);
      } else {
        toast({ title: 'KaryaBot Error', description: data.error || 'No suggestion generated', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'KaryaBot Error', description: 'Failed to get KaryaBot suggestion', variant: 'destructive' });
    } finally {
      setAiLoading(false);
    }
  };

  // KaryaBot: Rephrase input professionally
  const handleRephrase = async () => {
    if (!input.trim()) return;
    setRephraseLoading(true);
    try {
      const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!groqApiKey) throw new Error('GROQ API key not set');
      const systemPrompt = `You are a job candidate. Rephrase the following message in a professional, friendly, and clear format suitable for communication with a recruiter. Do not add extra information, just improve the tone and clarity. Only return the improved message.`;
      const userPrompt = input.trim();
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3-8b-8192',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.5,
          max_tokens: 400,
        }),
      });
      const data = await res.json();
      if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
        setInput(data.choices[0].message.content.trim());
      } else {
        toast({ title: 'KaryaBot Error', description: 'Failed to rephrase message', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'AI Error', description: 'Failed to rephrase message', variant: 'destructive' });
    } finally {
      setRephraseLoading(false);
    }
  };

  const currentStatus = selectedApplication?.status || 'pending';

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black flex flex-col min-h-screen">
      <Navigation />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        <div className="flex flex-col md:flex-row bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden border border-gray-700/50 backdrop-blur-sm" style={{ minHeight: '70vh' }}>
          {/* Left: Job List */}
          <div className="w-full md:w-1/3 lg:w-1/4 border-r border-gray-700/50 bg-gray-900/80 flex flex-col rounded-l-2xl">
            <div className="flex items-center gap-2 p-4 border-b border-gray-700/50 bg-gray-900/80 sticky top-0 z-10">
              <MessageCircle className="h-6 w-6 text-orange-400" />
              <span className="font-bold text-lg text-orange-100">My Job Chatsss</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-gray-500">Loading...</div>
              ) : applications.length === 0 ? (
                <div className="p-4 text-gray-500">No job applications found.</div>
              ) : (
                <ul>
                  {applications.map(app => {
                    const logoUrl = app.job_data?.companies?.logo_url;
                    const companyName = app.job_data?.company;
                    return (
                      <li
                        key={app.job_id}
                        className={`cursor-pointer px-4 py-3 border-b border-gray-700/50 flex items-center gap-3 transition-all group ${selectedJobId === app.job_id 
                          ? 'bg-orange-900/30 border-l-4 border-orange-500' 
                          : 'hover:bg-gray-800/60'}`}
                        onClick={() => setSelectedJobId(app.job_id)}
                      >
                        {/* Company logo (JobCard style) */}
                        {logoUrl ? (
                          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-700/50">
                            <img
                              src={logoUrl}
                              alt={companyName || 'Company'}
                              className="w-full h-full object-cover"
                              onError={e => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-base hidden">
                              {companyName?.[0]?.toUpperCase() || 'C'}
                            </div>
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                            {companyName?.[0]?.toUpperCase() || 'C'}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium truncate ${
                            selectedJobId === app.job_id ? 'text-orange-200' : 'text-gray-200'
                          }`}>
                            {app.job_data?.title || 'Job'}
                          </div>
                          <div className="text-xs text-gray-400 truncate">{companyName}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
          {/* Right: Chat Area */}
          <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 to-black relative">
            {/* Sticky header */}
            <div className="flex items-center gap-2 p-4 border-b border-gray-700/50 bg-gray-900/80 shadow-sm sticky top-0 z-10 rounded-tr-2xl relative">
              <span className="font-semibold text-orange-300 text-lg truncate">
                {selectedApplication?.job_data?.title || 'Select a job to chat'}
              </span>
              {selectedApplication?.job_data?.company && (
                <span className="ml-2 text-gray-300 text-sm truncate">@ {selectedApplication.job_data.company}</span>
              )}
              {/* Status Flow Button */}
              {selectedJobId && (
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full shadow-sm border border-blue-200 transition-all"
                  onClick={() => setShowStatusFlow(true)}
                  title="Show application status flow"
                >
                  Show Status Flow
                </button>
              )}
            </div>
            <div
              className="flex-1 overflow-y-auto p-4 sm:p-6 bg-transparent flex flex-col gap-2"
              style={{ maxHeight: '60vh', minHeight: '40vh' }}
            >
              {selectedJobId ? (
                <>
                  {/* User/recruiter chat messages from DB */}
                  <div className="flex flex-col gap-3 flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
                    {isChatLoading ? (
                      <div className="text-gray-400">Loading chat...</div>
                    ) : (
                      messages.length === 0 ? (
                        <div className="text-gray-400 text-center mt-8">No messages yet. Start the conversation!</div>
                      ) : (
                        messages.map((msg, idx) => {
                          const isUser = msg.sender_id === candidateId;
                          const initials = isUser
                            ? (userProfile?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase()
                            : (selectedApplication?.job_data?.company?.[0] || 'R').toUpperCase();
                          return (
                            <div key={msg.id || idx} className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                              {!isUser && (
                                <div className="w-8 h-8 rounded-full bg-orange-500/90 flex items-center justify-center text-white font-bold text-base shadow-sm">
                                  {initials}
                                </div>
                              )}
                              <div className={`max-w-[70%] px-4 py-2 rounded-2xl shadow text-sm break-words relative ${
                                isUser
                                  ? 'bg-orange-600 text-white self-end rounded-br-md border border-orange-700/50'
                                  : 'bg-gray-800 text-gray-100 self-start border border-gray-700/50 rounded-bl-md'
                              }`}>
                                <span className="block text-xs mb-1 opacity-80">{isUser ? 'You' : 'Recruiter'}</span>
                                {msg.content}
                                <div className={`text-[10px] mt-1 text-right ${
                                  isUser ? 'text-orange-200/80' : 'text-gray-400'
                                }`}>
                                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                              {isUser && (
                                <div className="w-8 h-8 rounded-full bg-orange-600/90 flex items-center justify-center text-white font-bold text-base shadow-sm">
                                  {initials}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )
                    )}
                    <div ref={chatBottomRef} />
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">Select a job to start chatting</div>
              )}
            </div>
            {/* Input area with divider and background */}
            {selectedJobId && (
              <div className="p-4 border-t border-gray-700/50 bg-gray-900/80 flex flex-col gap-3 rounded-b-2xl">
                {/* KaryaBot Suggestion UI */}
                {aiSuggestion && (
                  <div className="w-full mb-1 p-3 bg-orange-900/30 border border-orange-800/50 rounded-lg text-sm flex items-center justify-between gap-3 shadow-lg">
                    <span className="text-orange-100">{aiSuggestion}</span>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setInput(aiSuggestion)}
                      className="bg-orange-600/20 hover:bg-orange-600/40 border-orange-600/50 text-orange-100 hover:text-white"
                    >
                      Use Suggestion
                    </Button>
                  </div>
                )}
                <div className="flex gap-2 items-center">
                  <div className="relative flex-1">
                    <Input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="Type your message..."
                      onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                      className="flex-1 rounded-full border-2 border-gray-700 focus:border-orange-500 bg-gray-800/80 text-gray-100 placeholder-gray-400 px-4 py-2 shadow-lg focus:ring-2 focus:ring-orange-500/30 transition-all"
                      disabled={aiLoading || rephraseLoading}
                    />
                    {!input.trim() && !aiLoading && (
                      <button
                        onClick={handleAISuggest}
                        disabled={aiLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 transition-colors"
                        title="Get KaryaBot suggestion"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>KaryaBot</span>
                      </button>
                    )}
                  </div>
                  
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={handleRephrase}
                    disabled={rephraseLoading || !input.trim()}
                    title="Rephrase professionally with KaryaBot"
                    className="text-orange-400 hover:bg-orange-900/40 hover:text-orange-300 active:bg-orange-800/50 rounded-full p-2"
                  >
                    {rephraseLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <img
                        src={aiLogo}
                        alt="KaryaBot Logo"
                        className={`h-5 w-5 ${aiLoading ? 'animate-pulse' : ''}`}
                        style={{ transition: 'all 0.3s ease' }}
                      />
                    )}
                  </Button>
                  
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim() || !selectedJobId || !recruiterId || !candidateId || aiLoading || rephraseLoading}
                    className="rounded-full bg-orange-600 hover:bg-orange-500 active:bg-orange-600 text-white shadow-lg px-4 py-2 transition-all hover:shadow-orange-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
      {/* Status Flow Modal rendered globally, outside chat area */}
      {showStatusFlow && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center transition-opacity"
            onClick={() => setShowStatusFlow(false)}
          ></div>
          {/* Modal Box */}
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ pointerEvents: 'none' }}
          >
            <div
              className="bg-gray-800 border border-orange-500/30 rounded-2xl shadow-2xl w-full max-w-xs p-6 relative flex flex-col items-center backdrop-blur-lg"
              style={{ pointerEvents: 'auto' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                className="absolute top-3 right-3 text-gray-400 hover:text-orange-400 font-bold text-xl px-2 py-0.5 rounded-full hover:bg-gray-700/50 transition-colors"
                onClick={() => setShowStatusFlow(false)}
                title="Close"
              >
                &times;
              </button>
              <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4 border border-orange-500/20">
                <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    <path d="m18 15.28 2.3-2.3a1 1 0 0 1 1.4 0l2.6 2.6"/>
                    <path d="m22 22-3-3-3 3"/>
                  </svg>
                </div>
              </div>
              <h3 className="text-xl font-bold text-orange-300 mb-6">Application Status</h3>
              <div className="w-full space-y-5">
                {statusOrder.map((status, idx) => {
                  const isActive = statusOrder.indexOf(currentStatus) >= idx;
                  const isCurrent = currentStatus === status;
                  const statusLabels = {
                    pending: 'Application Received',
                    reviewed: 'Under Review',
                    interview: 'Interview',
                    hired: 'Hired',
                    rejected: 'Not Selected'
                  };
                  return (
                    <div key={status} className="flex items-center">
                      <div className={`relative w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        isActive 
                          ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20'
                          : 'bg-gray-700/80 text-gray-400 border border-gray-600/50'
                      }`}>
                        {isActive ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        ) : (
                          <span className="font-medium">{idx + 1}</span>
                        )}
                        {isCurrent && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-400 rounded-full border-2 border-gray-800"></span>
                        )}
                      </div>
                      <div className="ml-3 min-w-0">
                        <div className={`text-sm font-medium ${
                          isActive ? 'text-orange-100' : 'text-gray-400'
                        }`}>
                          {statusLabels[status as keyof typeof statusLabels] || status.charAt(0).toUpperCase() + status.slice(1)}
                        </div>
                      </div>
                      {idx < statusOrder.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-3 ${
                          statusOrder.indexOf(currentStatus) > idx 
                            ? 'bg-gradient-to-r from-orange-500/80 to-orange-500/30' 
                            : 'bg-gray-700/50'
                        } rounded-full`}></div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 w-full pt-4 border-t border-gray-700/50">
                <div className="text-sm font-medium text-orange-300 mb-2 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 16v-4"/>
                    <path d="M12 8h.01"/>
                  </svg>
                  Next Steps:
                </div>
                <ul className="text-sm text-gray-300 space-y-2 pl-2">
                  {currentStatus === 'pending' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>Your application is under review by the hiring team</span>
                    </li>
                  )}
                  {currentStatus === 'reviewed' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>The recruiter is actively considering your application</span>
                    </li>
                  )}
                  {currentStatus === 'interview' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>Prepare for your upcoming interview session</span>
                    </li>
                  )}
                  {currentStatus === 'hired' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>Congratulations! Complete your onboarding steps</span>
                    </li>
                  )}
                  {currentStatus === 'rejected' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>We encourage you to apply to other relevant positions</span>
                    </li>
                  )}
                </ul>
              </div>
              <button
                onClick={() => setShowStatusFlow(false)}
                className="mt-6 w-full py-2 px-4 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-orange-500/20"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Chat;
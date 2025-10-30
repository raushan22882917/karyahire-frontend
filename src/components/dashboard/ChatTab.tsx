import React, { useState, useEffect, useRef } from 'react';
import { useAllApplications } from '@/hooks/useAllApplications';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useRecruiterChat } from '@/hooks/useRecruiterChat';
import { useToast } from '@/hooks/use-toast';
import aiLogo from '/ai.png';

// No mock messages; chat will only show real messages

// Status to recruiter message mapping - updated for all application types
const statusMessages: Record<string, string> = {
  // Common statuses
  pending: 'Your application has been received and is pending review.',
  reviewed: 'Your application has been reviewed by the recruiter.',
  
  // Job applications specific
  interview: 'You have been invited for an interview.',
  hired: 'Congratulations! You have been hired for this position.',
  rejected: 'We regret to inform you that your application was not selected.',
  
  // Remote and Internship specific
  shortlisted: 'Great news! You have been shortlisted for the next round.',
  accepted: 'Congratulations! Your application has been accepted.',
};

// Status order for different application types
const statusOrderMap = {
  jobs: ['pending', 'reviewed', 'interview', 'hired', 'rejected'],
  remote: ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'],
  internship: ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'],

};

// Status labels for different application types
const statusLabelsMap = {
  jobs: {
    pending: 'Application Received',
    reviewed: 'Under Review',
    interview: 'Interview',
    hired: 'Hired',
    rejected: 'Not Selected'
  },
  remote: {
    pending: 'Application Received',
    reviewed: 'Under Review',
    shortlisted: 'Shortlisted',
    accepted: 'Accepted',
    rejected: 'Not Selected'
  },
  internship: {
    pending: 'Application Received',
    reviewed: 'Under Review',
    shortlisted: 'Shortlisted',
    accepted: 'Accepted',
    rejected: 'Not Selected'
  },
  startup_ai: {
    pending: 'Application Received',
    reviewed: 'Under Review',
    interview: 'Interview',
    hired: 'Hired',
    rejected: 'Not Selected'
  },
  govt_research: {
    pending: 'Application Received',
    reviewed: 'Under Review',
    interview: 'Interview',
    hired: 'Hired',
    rejected: 'Not Selected'
  },
};

function getStatusMessageSequence(status: string | null, jobCategory: string = 'jobs') {
  const order = statusOrderMap[jobCategory as keyof typeof statusOrderMap] || statusOrderMap.jobs;
  const idx = order.indexOf(status || 'pending');
  if (idx === -1) return [statusMessages['pending']];
  
  // If rejected, only show up to rejected
  if (status === 'rejected') return order.slice(0, idx + 1).map(s => statusMessages[s] || `Status: ${s}`);
  // If hired/accepted, only show up to that status
  if (status === 'hired' || status === 'accepted') return order.slice(0, idx + 1).map(s => statusMessages[s] || `Status: ${s}`);
  // Otherwise, show up to current status
  return order.slice(0, idx + 1).map(s => statusMessages[s] || `Status: ${s}`);
}

// Helper to get status color
const getStatusColor = (status: string | null) => {
  if (!status) return 'bg-gray-700/80 text-gray-400 border border-gray-600/50';
  
  switch (status) {
    case 'pending':
      return 'bg-gray-700/80 text-gray-400 border border-gray-600/50';
    case 'reviewed':
      return 'bg-blue-700/80 text-blue-300 border border-blue-600/50';
    case 'interview':
      return 'bg-purple-700/80 text-purple-300 border border-purple-600/50';
    case 'hired':
      return 'bg-green-700/80 text-green-300 border border-green-600/50';
    case 'rejected':
      return 'bg-red-700/80 text-red-300 border border-red-600/50';
    case 'shortlisted':
      return 'bg-yellow-700/80 text-yellow-300 border border-yellow-600/50';
    case 'accepted':
      return 'bg-teal-700/80 text-teal-300 border border-teal-600/50';
    default:
      return 'bg-gray-700/80 text-gray-400 border border-gray-600/50';
  }
};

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
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Find the selected application
  const selectedApplication = applications.find(app => app.job_id === selectedJobId);
  const recruiterId = selectedApplication?.job_data?.recruiter_id || null;
  const candidateId = userProfile?.id || user?.id || null;

  // Get current job category and status order
  const currentJobCategory = selectedApplication?.job_category || 'jobs';
  const currentStatusOrder = statusOrderMap[currentJobCategory as keyof typeof statusOrderMap] || statusOrderMap.jobs;
  const currentStatusLabels = statusLabelsMap[currentJobCategory as keyof typeof statusLabelsMap] || statusLabelsMap.jobs;

  // Filter applications by status if needed
  const filteredApplications = selectedStatusFilter === 'all' 
    ? applications 
    : applications.filter(app => app.status === selectedStatusFilter);

  // Get unique statuses for filtering
  const uniqueStatuses = Array.from(new Set(applications.map(app => app.status))).filter(Boolean).sort();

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

  // AI: Suggest a professional reply to recruiter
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
        toast({ title: 'AI Error', description: data.error || 'No suggestion generated', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'AI Error', description: 'Failed to get AI suggestion', variant: 'destructive' });
    } finally {
      setAiLoading(false);
    }
  };

  // Get action items based on application status
  const getActionItems = (status: string | null, jobCategory: string = 'jobs') => {
    if (!status) return [];
    
    const actions = {
      pending: [
        'Follow up with the recruiter after 1-2 weeks',
        'Prepare your portfolio and references',
        'Research the company and role thoroughly'
      ],
      reviewed: [
        'Send a thank you note for the review',
        'Prepare for potential next steps',
        'Update your skills based on feedback'
      ],
      shortlisted: [
        'Prepare for final round interviews',
        'Research company culture and values',
        'Prepare questions for the hiring team'
      ],
      interview: [
        'Review common interview questions',
        'Prepare your STAR method responses',
        'Research the interviewers if possible'
      ],
      hired: [
        'Complete onboarding paperwork',
        'Prepare for your first day',
        'Connect with your new team members'
      ],
      accepted: [
        'Review offer details carefully',
        'Prepare for your start date',
        'Complete any pre-employment requirements'
      ],
      rejected: [
        'Request feedback for improvement',
        'Apply to other relevant positions',
        'Continue building your skills'
      ]
    };
    
    return actions[status as keyof typeof actions] || [];
  };

  // AI: Rephrase input professionally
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
        toast({ title: 'AI Error', description: 'Failed to rephrase message', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'AI Error', description: 'Failed to rephrase message', variant: 'destructive' });
    } finally {
      setRephraseLoading(false);
    }
  };

  const currentStatus = selectedApplication?.status || 'pending';

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black h-screen w-full">
      <div className="w-full h-screen flex flex-col md:flex-row">
        {/* Left: Job List */}
        <div className="w-full md:w-1/3 lg:w-1/4 border-r border-gray-700/50 bg-gray-900/80 flex flex-col h-screen">
          <div className="flex items-center gap-2 p-4 border-b border-gray-700/50 bg-gray-900/80 sticky top-0 z-10">
            <MessageCircle className="h-6 w-6 text-orange-400" />
            <span className="font-bold text-lg text-orange-100">My Job Chats</span>
          </div>
          
          {/* Status Filter */}
          <div className="p-3 border-b border-gray-700/50">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStatusFilter('all')}
                className={`px-2 py-1 text-xs rounded-full transition-all ${
                  selectedStatusFilter === 'all'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                All ({applications.length})
              </button>
              {uniqueStatuses.map(status => {
                const count = applications.filter(app => app.status === status).length;
                return (
                  <button
                    key={status}
                    onClick={() => setSelectedStatusFilter(status)}
                    className={`px-2 py-1 text-xs rounded-full transition-all ${
                      selectedStatusFilter === status
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
                  </button>
                );
              })}
            </div>
            
            {/* Status Summary */}
            <div className="mt-3 pt-3 border-t border-gray-700/50">
              <div className="text-xs text-gray-400 mb-2">Status Summary:</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {uniqueStatuses.slice(0, 4).map(status => {
                  const count = applications.filter(app => app.status === status).length;
                  const percentage = applications.length > 0 ? Math.round((count / applications.length) * 100) : 0;
                  return (
                    <div key={status} className="flex justify-between">
                      <span className="text-gray-300">{status.charAt(0).toUpperCase() + status.slice(1)}:</span>
                      <span className="text-gray-400">{count} ({percentage}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-gray-500">Loading...</div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-4 text-gray-500">
                {selectedStatusFilter === 'all' ? 'No job applications found.' : `No applications with status "${selectedStatusFilter}".`}
              </div>
            ) : (
              <ul>
                {filteredApplications.map(app => {
                  const logoUrl = app.job_data?.companies?.logo_url;
                  const companyName = app.job_data?.company;
                  const statusColor = getStatusColor(app.status);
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
                        {/* Status Badge */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                            {app.status?.charAt(0).toUpperCase() + app.status?.slice(1) || 'Pending'}
                          </span>
                          {app.job_category && app.job_category !== 'jobs' && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-900/30 text-blue-300 border border-blue-700/50">
                              {app.job_category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        
        {/* Right: Chat Area */}
        <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 to-black h-screen">
          {/* Sticky header */}
          <div className="flex items-center gap-2 p-4 border-b border-gray-700/50 bg-gray-900/80 shadow-sm sticky top-0 z-10">
            <span className="font-semibold text-orange-300 text-lg truncate">
              {selectedApplication?.job_data?.title || 'Select a job to chat'}
            </span>
            {selectedApplication?.job_data?.company && (
              <span className="ml-2 text-gray-300 text-sm truncate">@ {selectedApplication.job_data.company}</span>
            )}
            {/* Status Flow Button */}
            {selectedJobId && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-2">
                <button
                  className="bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full shadow-sm border border-blue-200 transition-all"
                  onClick={() => setShowStatusFlow(true)}
                  title="Show application status flow"
                >
                  Show Status Flow
                </button>
                {currentStatus && currentStatus !== 'hired' && currentStatus !== 'accepted' && (
                  <button
                    className="bg-green-100 hover:bg-green-200 text-green-700 text-xs font-semibold px-3 py-1 rounded-full shadow-sm border border-green-200 transition-all"
                    onClick={() => {
                      const actions = getActionItems(currentStatus, currentJobCategory);
                      if (actions.length > 0) {
                        toast({
                          title: 'Quick Actions',
                          description: `Here are your next steps: ${actions[0]}`,
                          variant: 'default'
                        });
                      }
                    }}
                    title="Get quick action tip"
                  >
                    Quick Tip
                  </button>
                )}
              </div>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-transparent flex flex-col gap-2" style={{ height: 'calc(100vh - 200px)' }}>
            {selectedJobId ? (
              <>
                {/* User/recruiter chat messages from DB */}
                <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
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
          
          {/* Input area */}
          {selectedJobId && (
            <div className="p-4 border-t border-gray-700/50 bg-gray-900/80 flex flex-col gap-3">
              {/* AI Suggestion UI */}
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
                </div>
                
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={handleRephrase}
                  disabled={rephraseLoading || !input.trim()}
                  title="Rephrase professionally with AI"
                  className="text-orange-400 hover:bg-orange-900/40 hover:text-orange-300 active:bg-orange-800/50 rounded-full p-2"
                >
                  {rephraseLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <img
                      src={aiLogo}
                      alt="AI Logo"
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
      
      {/* Status Flow Modal */}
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
                {currentStatusOrder.map((status, idx) => {
                  const isActive = currentStatusOrder.indexOf(currentStatus) >= idx;
                  const isCurrent = currentStatus === status;
                  const statusLabel = currentStatusLabels[status as keyof typeof currentStatusLabels] || status.charAt(0).toUpperCase() + status.slice(1);
                  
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
                          {statusLabel}
                        </div>
                      </div>
                      {idx < currentStatusOrder.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-3 ${
                          currentStatusOrder.indexOf(currentStatus) > idx 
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
                  {currentStatus === 'shortlisted' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>Great! You're in the final selection pool</span>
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
                  {currentStatus === 'accepted' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>Congratulations! Your application has been accepted</span>
                    </li>
                  )}
                  {currentStatus === 'rejected' && (
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">•</span>
                      <span>We encourage you to apply to other relevant positions</span>
                    </li>
                  )}
                </ul>
                
                {/* Action Items */}
                <div className="mt-6 pt-4 border-t border-gray-700/50">
                  <div className="text-sm font-medium text-blue-300 mb-2 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                      <path d="M9 11H1l8-8v6a4 4 0 0 0 4 4h6l-8 8v-6a4 4 0 0 0-4-4z"/>
                    </svg>
                    Recommended Actions:
                  </div>
                  <ul className="text-sm text-gray-300 space-y-2 pl-2">
                    {getActionItems(currentStatus, currentJobCategory).map((action, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-400 mt-0.5">•</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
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
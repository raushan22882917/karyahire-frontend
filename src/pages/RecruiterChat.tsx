import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send, Users, Paperclip, Image as ImageIcon, FileText } from 'lucide-react';
import { useRecruiterJobs, useRecruiterApplications } from '@/hooks/useRecruiterData';
import { useRecruiterChat, ChatMessage } from '@/hooks/useRecruiterChat';
import { useAuth } from '@/contexts/AuthContext';
import { RecruiterLayout } from '@/components/recruiter/RecruiterLayout';
import { RecruiterPageHeader } from '@/components/recruiter/RecruiterPageHeader';
import { RecruiterActionButton } from '@/components/recruiter/RecruiterActionButton';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles } from 'lucide-react';

const getFileType = (fileName: string) => {
  if (!fileName) return 'file';
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext!)) return 'image';
  if (['pdf', 'doc', 'docx', 'txt'].includes(ext!)) return 'doc';
  return 'file';
};

const RecruiterChat = () => {
  const { user, userProfile } = useAuth();
  const { data: jobs = [], isLoading: jobsLoading } = useRecruiterJobs();
  const { data: applications = [], isLoading: applicationsLoading, refetch } = useRecruiterApplications();
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id || null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [rephraseLoading, setRephraseLoading] = useState(false);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);

  // Candidates for the selected job (status: interview)
  const candidates = applications.filter(app => app.job_id === selectedJobId && app.status === "interview");
  // Map candidate_id to user_id for compatibility
  const candidatesWithId = candidates.map(app => ({ ...app, candidate_id: app.user_id }));
  const selectedCandidate = candidatesWithId.find(c => c.candidate_id === selectedCandidateId);
  const recruiterId = userProfile?.id || user?.id || null;
  const candidateId = selectedCandidate?.candidate_id || null;

  // Filter candidates by search
  const filteredCandidates = candidatesWithId.filter(app => {
    const search = candidateSearch.toLowerCase();
    return (
      app.profiles?.full_name?.toLowerCase().includes(search) ||
      app.profiles?.email?.toLowerCase().includes(search) ||
      app.candidate_name?.toLowerCase().includes(search) ||
      app.candidate_id?.toLowerCase().includes(search)
    );
  });

  // Handle candidate checkbox
  const handleCandidateCheckbox = (id: string) => {
    setSelectedCandidateIds(prev =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  // Send message to selected candidates
  const handleSendToSelected = async () => {
    if (!input.trim() || !recruiterId || !selectedCandidateIds.length || !selectedJobId) return;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const isLink = urlRegex.test(input.trim());
    for (const candidateId of selectedCandidateIds) {
      await sendMessage({
        job_id: selectedJobId,
        recruiter_id: recruiterId,
        candidate_id: candidateId,
        sender_id: recruiterId,
        message_type: isLink ? 'link' : 'text',
        content: input.trim(),
      });
    }
    setInput('');
  };

  // Chat hook
  const { messages, isLoading: chatLoading, sendMessage, uploadFile } = useRecruiterChat(
    selectedJobId,
    recruiterId,
    candidateId
  );

  // Scroll to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedCandidateId]);

  // File upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !recruiterId) return;
    setUploading(true);
    try {
      const { url, fileName } = await uploadFile(file, recruiterId);
      const type = getFileType(fileName);
      await sendMessage({
        job_id: selectedJobId!,
        recruiter_id: recruiterId!,
        candidate_id: candidateId!,
        sender_id: recruiterId!,
        message_type: type === 'image' ? 'image' : 'file',
        content: url,
        file_name: fileName,
      });
    } catch (err) {
      alert('File upload failed');
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Send text/link message
  const handleSend = async () => {
    if (!input.trim() || !recruiterId || !candidateId || !selectedJobId) return;
    // Detect link
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const isLink = urlRegex.test(input.trim());
    await sendMessage({
      job_id: selectedJobId,
      recruiter_id: recruiterId,
      candidate_id: candidateId,
      sender_id: recruiterId,
      message_type: isLink ? 'link' : 'text',
      content: input.trim(),
    });
    setInput('');
  };

  // AI message suggestion handler
  const handleAISuggest = async () => {
    if (!selectedCandidate) return;
    setAiLoading(true);
    setAiSuggestion(null);
    try {
      const candidate = {
        name: selectedCandidate.profiles?.full_name || selectedCandidate.candidate_name || 'Candidate',
        email: selectedCandidate.profiles?.email || '',
        job_title: jobs.find(j => j.id === selectedCandidate.job_id)?.title || '',
        current_stage: selectedCandidate.status,
        applied_date: selectedCandidate.applied_at,
      };
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL || '/functions/v1'}/hiring-ai-assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_insight', candidate }),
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

  // AI rephrase handler
  const handleRephrase = async () => {
    if (!input.trim()) return;
    setRephraseLoading(true);
    try {
      const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!groqApiKey) throw new Error('GROQ API key not set');
      const systemPrompt = `You are an expert recruiter assistant. Rephrase the following message in a professional, friendly, and clear format suitable for communication with a job candidate. Do not add extra information, just improve the tone and clarity. Only return the improved message.`;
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

  return (
    <RecruiterLayout>
      <RecruiterPageHeader
        title="Recruiter Chat"
        description="Connect with candidates who applied to your jobs in real time"
      />
      <div className="flex bg-background rounded-lg border" style={{ minHeight: '70vh' }}>
        {/* Left: Job List */}
        <div className="w-1/4 border-r bg-background flex flex-col rounded-l-lg">
          <div className="flex items-center gap-2 p-4 border-b bg-secondary/50 rounded-tl-lg">
            <MessageCircle className="h-6 w-6 text-foreground" />
            <span className="font-bold text-lg">Job Listings</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {jobsLoading ? (
              <div className="p-4 text-muted">Loading...</div>
            ) : jobs.length === 0 ? (
              <div className="p-4 text-muted">No jobs found.</div>
            ) : (
              <ul>
                {jobs.map(job => (
                  <li
                    key={job.id}
                    className={`cursor-pointer px-4 py-3 border-b hover:bg-secondary/50 transition ${
                      selectedJobId === job.id ? 'bg-secondary' : ''
                    }`}
                    onClick={() => {
                      setSelectedJobId(job.id);
                      setSelectedCandidateId(null);
                    }}
                  >
                    <div className="font-medium truncate dark:text-white">
                      {job.title}
                    </div>
                    <div className="text-xs text-muted truncate dark:text-gray-300">{job.location}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* Middle: Candidate List */}
        <div className="w-1/4 border-r bg-background flex flex-col">
          <div className="flex items-center gap-2 p-4 border-b bg-secondary/50">
            <Users className="h-6 w-6 text-foreground" />
            <span className="font-bold text-lg">Candidates</span>
          </div>
          {/* Search bar */}
          <div className="p-2 border-b bg-background">
            <Input
              value={candidateSearch}
              onChange={e => setCandidateSearch(e.target.value)}
              placeholder="Search candidates..."
              className="w-full"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {applicationsLoading ? (
              <div className="p-4 text-muted">Loading...</div>
            ) : filteredCandidates.length === 0 ? (
              <div className="p-4 text-muted">No candidates for this job.</div>
            ) : (
              <ul>
                {filteredCandidates.map(app => (
                  <li
                    key={app.candidate_id}
                    className={`cursor-pointer px-4 py-3 border-b hover:bg-secondary/50 transition flex items-center gap-2 ${
                      selectedCandidateId === app.candidate_id ? 'bg-secondary' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCandidateIds.includes(app.candidate_id)}
                      onChange={e => {
                        e.stopPropagation();
                        handleCandidateCheckbox(app.candidate_id);
                      }}
                      onClick={e => e.stopPropagation()}
                    />
                    <div
                      className="flex-1 min-w-0"
                      onClick={() => setSelectedCandidateId(app.candidate_id)}
                    >
                      <div className="font-medium truncate dark:text-white">
                        {app.profiles?.full_name || app.candidate_name || app.candidate_id}
                      </div>
                      <div className="text-xs text-muted truncate dark:text-gray-300">
                        {app.profiles?.email || ''}
                      </div>
                      <div className="text-xs text-muted truncate dark:text-gray-300">{app.status}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* Right: Chat Area */}
        <div className="flex-1 flex flex-col rounded-r-lg">
          <div className="flex items-center gap-2 p-4 border-b bg-secondary/50 rounded-tr-lg">
            {selectedCandidate ? (
              <div>
                <div className="font-semibold text-lg dark:text-white">
                  {selectedCandidate.profiles?.full_name || selectedCandidate.candidate_name || selectedCandidate.candidate_id}
                </div>
                <div className="text-xs text-muted dark:text-gray-300">
                  {selectedCandidate.profiles?.email || ''}
                </div>
              </div>
            ) : (
              <span className="text-muted dark:text-gray-300">Select a candidate to chat</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-6 bg-secondary/20">
            {selectedCandidateId ? (
              <div className="flex flex-col gap-4">
                {chatLoading ? (
                  <div className="text-muted dark:text-gray-300">Loading chat...</div>
                ) : messages.length === 0 ? (
                  <div className="text-muted dark:text-gray-300">No messages yet. Start the conversation!</div>
                ) : (
                  messages.map((msg, idx) => {
                    const isRecruiter = msg.sender_id === recruiterId;
                    return (
                      <div key={msg.id || idx} className={`flex gap-2 ${isRecruiter ? 'justify-end' : 'justify-start'}`}>
                        {!isRecruiter && (
                          <Avatar>
                            <AvatarImage src={selectedCandidate?.profiles?.avatar_url || ''} />
                            <AvatarFallback>{selectedCandidate?.profiles?.full_name?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                        )}
                        <div className={`max-w-[70%] px-4 py-2 rounded-lg shadow text-sm break-words ${
                          isRecruiter
                            ? 'bg-primary text-primary-foreground self-end rounded-br-none dark:text-white'
                            : 'bg-background text-foreground self-start border rounded-bl-none dark:text-white'
                        }`}>
                          {/* Message content rendering */}
                          {msg.message_type === 'text' && <span className="dark:text-white">{msg.content}</span>}
                          {msg.message_type === 'link' && (
                            <a href={msg.content} target="_blank" rel="noopener noreferrer" className="underline text-blue-600 break-all dark:text-blue-300">{msg.content}</a>
                          )}
                          {msg.message_type === 'image' && (
                            <a href={msg.content} target="_blank" rel="noopener noreferrer">
                              <img src={msg.content} alt={msg.file_name || 'image'} className="max-w-xs max-h-48 rounded-md border mt-1" />
                            </a>
                          )}
                          {msg.message_type === 'file' && (
                            <a href={msg.content} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-700 underline mt-1 dark:text-blue-300">
                              <FileText className="w-4 h-4" />
                              {msg.file_name || 'Download file'}
                            </a>
                          )}
                          <div className="text-xs text-muted mt-1 text-right dark:text-gray-300">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        {isRecruiter && (
                          <Avatar>
                            <AvatarImage src={userProfile?.avatar_url || ''} />
                            <AvatarFallback>{userProfile?.full_name?.[0] || 'R'}</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted dark:text-gray-300">
                Select a candidate to start chatting
              </div>
            )}
          </div>
          {selectedCandidateId && (
            <div className="p-4 border-t bg-background flex flex-col gap-2 rounded-br-lg items-center">
              {/* AI Suggestion UI */}
              {aiSuggestion && (
                <div className="w-full mb-2 p-3 bg-blue-50 border border-blue-200 rounded text-sm flex items-center justify-between gap-2 dark:bg-blue-900 dark:border-blue-700 dark:text-white">
                  <span className="dark:text-white">{aiSuggestion}</span>
                  <Button size="sm" variant="outline" onClick={() => setInput(aiSuggestion)}>
                    Use Suggestion
                  </Button>
                </div>
              )}
              <div className="flex w-full gap-2 items-center">
                <button
                  type="button"
                  className="p-2 rounded hover:bg-secondary/50"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  title="Attach file or image"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  disabled={uploading}
                />
                <Input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Type your message..."
                  onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                  className="flex-1"
                  disabled={uploading}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={handleRephrase}
                  disabled={rephraseLoading || !input.trim()}
                  title="Rephrase professionally with AI"
                  className="ml-1"
                >
                  {rephraseLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-green-500" />}
                </Button>
                <RecruiterActionButton
                  icon={Send}
                  onClick={handleSend}
                  disabled={!input.trim() || uploading}
                  size="default"
                >
                  Send
                </RecruiterActionButton>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleSendToSelected}
                  disabled={!input.trim() || !selectedCandidateIds.length || uploading}
                  className="ml-1"
                >
                  Send to Selected
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </RecruiterLayout>
  );
};

export default RecruiterChat; 
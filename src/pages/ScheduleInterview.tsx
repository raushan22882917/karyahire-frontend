
import React, { useState } from "react";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAllJobs } from "@/hooks/useAllJobs";
import { supabase } from "@/integrations/supabase/client";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";
import { generateInterviewEmailWithGroq } from "@/lib/aiCompare";
import { RecruiterPageHeader } from "@/components/recruiter/RecruiterPageHeader";
import { Calendar, Clock, Mail, Users, Video, Send, MessageSquare, User, Settings, Upload, Download, FileText } from "lucide-react";

import aiImg from '/public/ai.png';

const tabs = [
  { label: "Email Templates", icon: Mail },
  { label: "Communication Log", icon: MessageSquare },
  { label: "Candidate Segments", icon: Users },
];

const CommunicationCenter = () => {
  const [activeTab, setActiveTab] = useState(1);
  const defaultPrompt = "Invite the candidate for a one-to-one interview for the selected job. Include date, time, and a Zoom link. Make it professional and friendly.";
  const [search, setSearch] = useState(defaultPrompt);

  // --- Templates Tab State ---
  const { data: jobs = [] } = useAllJobs();
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [templateCandidates, setTemplateCandidates] = useState<any[]>([]);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [emailTemplate, setEmailTemplate] = useState<string>("");
  const [emailSubject, setEmailSubject] = useState<string>("");
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [interviewTimes, setInterviewTimes] = useState<Record<string, string>>({});
  const [zoomLinks, setZoomLinks] = useState<Record<string, string>>({});
  const [mainZoomLink, setMainZoomLink] = useState<string>("");
  const [communicationLog, setCommunicationLog] = useState<any[]>([]);
  const { user } = useAuth();

  // CSV Template State
  const [csvData, setCsvData] = useState<Array<{ date: string; link: string }>>([]);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvProcessing, setCsvProcessing] = useState(false);

  // Fetch candidates with 'interview' status for selected job
  React.useEffect(() => {
    if (activeTab === 0 && selectedJobId) {
      setTemplateLoading(true);
      supabase
        .from("applications")
        .select("*, profiles:profiles(id, full_name, email)")
        .eq("job_id", selectedJobId)
        .eq("status", "interview")
        .then(({ data, error }) => {
          if (error) {
            toast.error("Failed to fetch candidates");
            setTemplateCandidates([]);
          } else {
            setTemplateCandidates(data || []);
          }
          setTemplateLoading(false);
        });
    } else if (activeTab === 0) {
      setTemplateCandidates([]);
    }
  }, [activeTab, selectedJobId]);

  // Generate email template using Groq AI
  const generateEmail = async (candidate: any) => {
    setSelectedCandidate(candidate);
    setEmailTemplate("Generating...");
    const job = jobs.find((j: any) => j.id === selectedJobId);
    try {
      const { data, error } = await supabase.functions.invoke('hiring-ai-assistant', {
        body: {
          type: 'interview-invite',
          candidate: candidate.profiles,
          job,
        }
      });
      console.log('Supabase function result:', { data, error });
      if (error) throw error;
      setEmailTemplate(data?.response || 'Error generating email');
    } catch (err) {
      console.error('Supabase function error:', err);
      setEmailTemplate('Error generating email');
      toast.error('Failed to generate email');
    }
  };

  // CSV Template Functions
  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      processCsvFile(file);
    } else {
      toast.error('Please upload a valid CSV file');
    }
  };

  const processCsvFile = (file: File) => {
    setCsvProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target?.result as string;
        const lines = csv.split('\n');
        const data: Array<{ date: string; link: string }> = [];
        
        // Skip header row and process data
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line) {
            const [date, link] = line.split(',').map(item => item.trim().replace(/"/g, ''));
            if (date && link) {
              data.push({ date, link });
            }
          }
        }
        
        setCsvData(data);
        toast.success(`Processed ${data.length} interview slots from CSV`);
      } catch (error) {
        toast.error('Error processing CSV file');
        console.error('CSV processing error:', error);
      }
      setCsvProcessing(false);
    };
    reader.readAsText(file);
  };

  const assignCsvSlotsToCandidates = () => {
    if (csvData.length === 0) {
      toast.error('No CSV data available');
      return;
    }
    
    if (templateCandidates.length === 0) {
      toast.error('No candidates available');
      return;
    }

    const newInterviewTimes: Record<string, string> = { ...interviewTimes };
    const newZoomLinks: Record<string, string> = { ...zoomLinks };

    templateCandidates.forEach((candidate, index) => {
      const slotIndex = index % csvData.length;
      const slot = csvData[slotIndex];
      
      // Convert date string to datetime-local format
      const dateObj = new Date(slot.date);
      const formattedDate = dateObj.toISOString().slice(0, 16);
      
      newInterviewTimes[candidate.id] = formattedDate;
      newZoomLinks[candidate.id] = slot.link;
    });

    setInterviewTimes(newInterviewTimes);
    setZoomLinks(newZoomLinks);
    toast.success(`Assigned ${Math.min(csvData.length, templateCandidates.length)} interview slots to candidates`);
  };

  const downloadCsvTemplate = () => {
    const csvContent = 'Date,Link\n2024-01-15 10:00,https://zoom.us/j/123456789\n2024-01-15 14:00,https://zoom.us/j/987654321\n2024-01-16 09:00,https://zoom.us/j/456789123';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interview_schedule_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Dummy data removed. If you want to fetch real communications, implement here.

  // Helper to send email via SMTP (using emailjs for frontend demo; in production, use backend API)
  async function sendEmailSMTP({ to, subject, body }) {
    try {
      // These values should be set in your .env and passed to the frontend (or use a backend endpoint for security)
      const serviceId = import.meta.env.VITE_SMTP_SERVICE_ID;
      const templateId = import.meta.env.VITE_SMTP_TEMPLATE_ID;
      const userId = import.meta.env.VITE_SMTP_USER_ID;
      if (!serviceId || !templateId || !userId) throw new Error('SMTP credentials not set');
      // const result = await emailjs.send(serviceId, templateId, {
      //   to_email: to,
      //   subject,
      //   message: body,
      // }, userId);
      // return result;
    } catch (err) {
      throw err;
    }
  }



  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <RecruiterSidebar />
        <SidebarInset className="flex-1">
          <div className="p-6 max-w-7xl mx-auto">
            <RecruiterPageHeader
              title="Schedule Interview"
              description="Manage candidate communications and schedule interviews efficiently"
            >
              <Button
                variant="outline"
                onClick={() => window.location.href = '/recruiter-dashboard'}
              >
                Back to Dashboard
              </Button>
            </RecruiterPageHeader>

            {/* Enhanced Tabs */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex space-x-1 rounded-lg bg-muted p-1">
                  {tabs.map((tab, idx) => {
                    const Icon = tab.icon;
                    return (
                <button
                  key={tab.label}
                        className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                    idx === activeTab
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setActiveTab(idx)}
                >
                        <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
                    );
                  })}
            </div>
              </CardContent>
            </Card>

            {/* Tab Content: Step 1 - Enhanced Templates Tab */}
            {activeTab === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Enhanced Candidate List */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Interview Candidates
                    </CardTitle>
                    <CardDescription>
                      Candidates scheduled for interviews
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                  {selectedJobId ? (
                    templateLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                          <span className="ml-2 text-sm">Loading...</span>
                        </div>
                    ) : templateCandidates.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                          No candidates found for interviews.
                        </div>
                    ) : (
                        <div className="space-y-3">
                        {templateCandidates.map((c: any) => (
                            <Card
                            key={c.id}
                              className={`p-4 cursor-pointer transition-all ${
                                selectedCandidate?.id === c.id ? 'ring-2 ring-primary bg-accent' : 'hover:shadow-sm'
                              }`}
                            onClick={() => {
                              setSelectedCandidate(c);
                              setMainZoomLink(zoomLinks[c.id] || "");
                            }}
                          >
                              <div className="flex items-center gap-3 mb-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="text-xs">
                                    {c.profiles?.full_name?.charAt(0)?.toUpperCase() || "?"}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-sm truncate">
                                    {c.profiles?.full_name || 'No Name'}
                                  </div>
                                  <div className="text-xs text-muted-foreground truncate">
                                    {c.profiles?.email || 'No Email'}
                                  </div>
                                </div>
                            </div>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-muted-foreground" />
                                  <Input
                              type="datetime-local"
                              value={interviewTimes[c.id] || ""}
                              onClick={e => e.stopPropagation()}
                              onChange={e => {
                                e.stopPropagation();
                                setInterviewTimes(prev => ({ ...prev, [c.id]: e.target.value }));
                              }}
                                    className="text-xs h-8"
                            />
                                </div>
                                <div className="flex items-center gap-2">
                                  <Video className="h-4 w-4 text-muted-foreground" />
                                  <Input
                              type="text"
                              placeholder="Zoom link"
                              value={zoomLinks[c.id] || ""}
                              onClick={e => e.stopPropagation()}
                              onChange={e => {
                                e.stopPropagation();
                                setZoomLinks(prev => ({ ...prev, [c.id]: e.target.value }));
                              }}
                                    className="text-xs h-8"
                                  />
                                </div>
                                {(interviewTimes[c.id] || zoomLinks[c.id]) && (
                                  <div className="text-xs text-green-600 bg-green-50 p-2 rounded border">
                                    <div className="font-medium">Scheduled:</div>
                                    {interviewTimes[c.id] && (
                                      <div>📅 {new Date(interviewTimes[c.id]).toLocaleString()}</div>
                                    )}
                                    {zoomLinks[c.id] && (
                                      <div>🔗 <a href={zoomLinks[c.id]} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Join Meeting</a></div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </Card>
                          ))}
                        </div>
                      )
                    ) : (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        Select a job to view candidates.
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                {/* Right: Enhanced Email Template UI */}
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" />
                        Interview Setup
                      </CardTitle>
                      <CardDescription>
                        Configure job position and generate personalized emails
                      </CardDescription>
                    </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Select Job Post</label>
                            <Select value={selectedJobId} onValueChange={(value) => {
                              setSelectedJobId(value);
                        setSelectedCandidate(null);
                        setEmailTemplate("");
                        setEmailSubject("");
                        setMainZoomLink("");
                            }}>
                              <SelectTrigger>
                                <SelectValue placeholder="-- Select Job --" />
                              </SelectTrigger>
                              <SelectContent>
                      {jobs.map((job: any) => (
                                  <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium mb-2">Zoom Link for this candidate</label>
                    <Input
                      type="text"
                      placeholder="Paste Zoom link here"
                      value={mainZoomLink}
                      onChange={e => {
                        setMainZoomLink(e.target.value);
                        if (selectedCandidate) {
                          setZoomLinks(prev => ({ ...prev, [selectedCandidate.id]: e.target.value }));
                        }
                      }}
                    />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium mb-2">Email Context (AI Prompt)</label>
                    <Textarea
                      placeholder={defaultPrompt}
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      rows={3}
                    />
                          </div>
                          
                          <div className="flex gap-2">
                            <Button onClick={async () => {
                      setEmailTemplate("Generating...");
                      setEmailSubject("");
                      const promptToUse = search && search.trim() ? search : defaultPrompt;
                      try {
                        if (!selectedCandidate) throw new Error('Please select a candidate');
                        const job = jobs.find((j: any) => j.id === selectedJobId);
                        const interview_time = interviewTimes[selectedCandidate.id] || '';
                        const zoom_link = mainZoomLink;
                        setZoomLinks(prev => ({ ...prev, [selectedCandidate.id]: mainZoomLink }));
                        const { subject, body } = await generateInterviewEmailWithGroq({
                          prompt: promptToUse,
                          candidate: selectedCandidate.profiles,
                          job,
                          interview_time,
                          zoom_link,
                        });
                        setEmailSubject(subject || 'Interview Invitation');
                        setEmailTemplate(body || 'Error generating email');
                      } catch (err) {
                        setEmailTemplate('Error generating email');
                        setEmailSubject('');
                        toast.error('Failed to generate email');
                      }
                    }}>
                              <Send className="h-4 w-4 mr-2" />
                      Generate Email
                    </Button>
                            
                            <Button variant="secondary" onClick={() => {
                      if (selectedJobId && emailTemplate && emailSubject && selectedCandidate) {
                        setCommunicationLog(prev => ([
                          ...prev,
                          {
                            name: selectedCandidate.profiles?.full_name || '',
                            email: selectedCandidate.profiles?.email || '',
                            interview_time: interviewTimes[selectedCandidate.id] || '',
                            zoom_link: zoomLinks[selectedCandidate.id] || '',
                            subject: emailSubject,
                            body: emailTemplate,
                          }
                        ]));
                        setActiveTab(1);
                      } else {
                        toast.error('Please select a candidate, job, and generate an email first.');
                      }
                    }}>
                              Next Step
                    </Button>
                  </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* CSV Template Card */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          CSV Template for Bulk Scheduling
                        </CardTitle>
                        <CardDescription>
                          Upload a CSV with interview dates and Zoom links to automatically assign to candidates
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {templateCandidates.length > 0 && (
                          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md mb-4">
                            <div className="text-sm text-blue-800">
                              <strong>{templateCandidates.length}</strong> candidates available for scheduling
                              {csvData.length > 0 && (
                                <span> • <strong>{csvData.length}</strong> interview slots from CSV</span>
                              )}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-4">
                          <Button variant="outline" onClick={downloadCsvTemplate}>
                            <Download className="h-4 w-4 mr-2" />
                            Download Template
                          </Button>
                          <div className="flex-1">
                            <label className="block text-sm font-medium mb-2">Upload CSV File</label>
                            <Input
                              type="file"
                              accept=".csv"
                              onChange={handleCsvUpload}
                              className="cursor-pointer"
                            />
                          </div>
                        </div>
                        
                        {csvData.length > 0 && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">
                                CSV Data: {csvData.length} interview slots loaded
                              </span>
                              <Button 
                                onClick={assignCsvSlotsToCandidates}
                                disabled={templateCandidates.length === 0}
                                size="sm"
                              >
                                <Upload className="h-4 w-4 mr-2" />
                                Assign to Candidates
                              </Button>
                            </div>
                            <div className="max-h-32 overflow-y-auto border rounded-md p-3 bg-muted">
                              {csvData.map((slot, index) => (
                                <div key={index} className="text-xs flex justify-between py-1">
                                  <span>Slot {index + 1}: {slot.date}</span>
                                  <span className="text-primary truncate max-w-32" title={slot.link}>
                                    {slot.link}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {csvProcessing && (
                          <div className="flex items-center justify-center py-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                            <span className="ml-2 text-sm">Processing CSV...</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                    
                    {/* Email Preview Card */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Mail className="h-5 w-5" />
                          Email Preview
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm w-20">Subject:</span>
                          <Input value={emailSubject} placeholder="Interview Invitation" readOnly />
                    </div>
                    <div>
                          <span className="font-medium text-sm">Body:</span>
                          <Textarea value={emailTemplate} readOnly rows={10} className="mt-2" />
                    </div>
                      </CardContent>
                    </Card>
                </div>
              </div>
            )}

            {/* Tab Content: Step 2 - Enhanced Communication Log Tab */}
            {activeTab === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Communication Log
                  </CardTitle>
                  <CardDescription>
                    Track and manage all candidate communications
                  </CardDescription>
                </CardHeader>
                <CardContent>
                      {communicationLog.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No communications to display yet.</p>
                      <p className="text-sm">Generate emails in the Templates tab to see them here.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {communicationLog.map((log, idx) => (
                        <Card key={idx} className="border-l-4 border-l-primary">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <Avatar>
                                  <AvatarFallback>
                                    {log.name.charAt(0)?.toUpperCase() || "?"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <h4 className="font-medium">{log.name}</h4>
                                  <p className="text-sm text-muted-foreground">{log.email}</p>
                                </div>
                              </div>
                              <div className="text-right text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {log.interview_time ? new Date(log.interview_time).toLocaleString() : 'No time set'}
                                </div>
                                {log.zoom_link && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Video className="h-3 w-3" />
                                    <a href={log.zoom_link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                      Join Meeting
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <span className="font-medium text-sm">Subject: </span>
                                <span className="text-sm">{log.subject}</span>
                              </div>
                              <div>
                                <span className="font-medium text-sm">Message:</span>
                                <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-line">
                                  {log.body}
                                </div>
                              </div>
                </div>
                          </CardContent>
                        </Card>
                      ))}
                      <div className="pt-4">
                  <Button
                          className="w-full"
                    onClick={async () => {
                      let success = 0, fail = 0;
                      for (const log of communicationLog) {
                        try {
                          await sendEmailSMTP({ to: log.email, subject: log.subject, body: log.body });
                          success++;
                        } catch (err) {
                          fail++;
                        }
                      }
                      if (success > 0) toast.success(`Sent ${success} email(s) successfully!`);
                      if (fail > 0) toast.error(`Failed to send ${fail} email(s).`);
                    }}
                  >
                          <Send className="h-4 w-4 mr-2" />
                          Send All Communications
                  </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab Content: Candidate Segments */}
            {activeTab === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Candidate Segments
                  </CardTitle>
                  <CardDescription>
                    Organize candidates into different segments for targeted communication
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Candidate segmentation feature coming soon.</p>
                    <p className="text-sm">Create custom groups based on skills, experience, and other criteria.</p>
            </div>
                </CardContent>
              </Card>
            )}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default CommunicationCenter;

function BulkEmailSend({ jobId, emailSubject, emailBody }: { jobId: string, emailSubject: string, emailBody: string }) {
  const [candidates, setCandidates] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [sending, setSending] = React.useState(false);
  const [interviewTimes, setInterviewTimes] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (jobId) {
      setLoading(true);
      supabase
        .from("applications")
        .select("*, profiles:profiles(id, full_name, email)")
        .eq("job_id", jobId)
        .order("applied_at", { ascending: false })
        .then(({ data, error }) => {
          setCandidates(data || []);
          setLoading(false);
        });
    } else {
      setCandidates([]);
    }
  }, [jobId]);

  const allSelected = candidates.length > 0 && selected.length === candidates.length;

  const handleSelectAll = () => {
    if (allSelected) setSelected([]);
    else setSelected(candidates.map(c => c.id));
  };

  const handleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleTimeChange = (id: string, value: string) => {
    setInterviewTimes(prev => ({ ...prev, [id]: value }));
  };

  const handleSend = async () => {
    setSending(true);
    // Placeholder: Simulate sending
    setTimeout(() => {
      toast.success(`Email sent to ${selected.length} candidate(s)!`);
      setSending(false);
    }, 1200);
  };

  return (
    <div>
      {loading ? (
        <div>Loading candidates...</div>
      ) : candidates.length === 0 ? (
        <div className="text-gray-500">No applicants found for this job.</div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-4">
            <input type="checkbox" checked={allSelected} onChange={handleSelectAll} />
            <span className="font-medium">Select All</span>
            <Button size="sm" onClick={handleSend} disabled={selected.length === 0 || sending}>
              {sending ? 'Sending...' : `Send Email to ${selected.length} Selected`}
            </Button>
          </div>
          <div className="border rounded-lg divide-y">
            {candidates.map((c: any) => (
              <div key={c.id} className="flex items-center gap-4 p-4 flex-wrap">
                <input
                  type="checkbox"
                  checked={selected.includes(c.id)}
                  onChange={() => handleSelect(c.id)}
                />
                <div className="flex-1 min-w-[180px]">
                  <div className="font-medium">{c.profiles?.full_name || 'No Name'}</div>
                  <div className="text-xs text-gray-500">{c.profiles?.email}</div>
                  <div className="text-xs text-gray-400">Applied: {c.applied_at ? format(new Date(c.applied_at), 'yyyy-MM-dd HH:mm') : '-'}</div>
                </div>
                <div className="flex flex-col gap-1 min-w-[200px]">
                  <label className="text-xs text-gray-500">Interview Time</label>
                  <input
                    type="datetime-local"
                    value={interviewTimes[c.id] || ""}
                    onChange={e => handleTimeChange(c.id, e.target.value)}
                    className="border rounded px-2 py-1 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 border rounded-lg p-6 bg-white shadow">
            <div className="mb-2 flex gap-2 items-center">
              <span className="font-semibold w-16">To:</span>
              <Input value={selected.map(id => {
                const cand = candidates.find(c => c.id === id);
                return cand?.profiles?.email || '';
              }).join(', ')} className="flex-1" readOnly />
            </div>
            <div className="mb-2 flex gap-2 items-center">
              <span className="font-semibold w-16">Subject:</span>
              <Input value={emailSubject} className="flex-1" readOnly />
            </div>
            <div>
              <span className="font-semibold">Body:</span>
              <Textarea value={emailBody} readOnly rows={10} className="w-full mt-1" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

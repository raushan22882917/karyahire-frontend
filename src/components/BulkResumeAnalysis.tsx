import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Upload, 
  FileText, 
  X, 
  AlertCircle, 
  Loader2,
  Brain,
  Download,
  RefreshCw,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  Users,
  BarChart3,
  FileSearch,
  Filter,
  Save,
  UserPlus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BulkResumeAnalysisProps {
  onAnalysisComplete?: (sessionId: string) => void;
}

// Isolated input component that doesn't re-render
const IsolatedInput = ({ 
  id, 
  value, 
  onChange, 
  placeholder, 
  className, 
  required = false 
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className: string;
  required?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== value) {
      inputRef.current.value = value;
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      defaultValue={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      required={required}
    />
  );
};

// Isolated textarea component that doesn't re-render
const IsolatedTextarea = ({ 
  id, 
  value, 
  onChange, 
  placeholder, 
  className, 
  rows = 8,
  required = false 
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className: string;
  rows?: number;
  required?: boolean;
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (textareaRef.current && textareaRef.current.value !== value) {
      textareaRef.current.value = value;
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <textarea
      ref={textareaRef}
      id={id}
      defaultValue={value}
      onChange={handleChange}
      placeholder={placeholder}
      rows={rows}
      className={className}
      required={required}
    />
  );
};


export const BulkResumeAnalysis: React.FC<BulkResumeAnalysisProps> = ({ onAnalysisComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<any>(null);
  const [selectedResumeIndex, setSelectedResumeIndex] = useState<number | null>(null);
  
  // Filter states
  const [filterScore, setFilterScore] = useState<string>('all');
  const [filterRecommendation, setFilterRecommendation] = useState<string>('all');
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  
  // Scoring feedback states
  const [showScoringFeedback, setShowScoringFeedback] = useState(false);
  const [userExpectedScore, setUserExpectedScore] = useState<string>('');
  const [scoringFeedback, setScoringFeedback] = useState<string>('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  
  const { toast } = useToast();

  const steps = [
    { id: 1, title: 'Company & Job Details', icon: FileSearch },
    { id: 2, title: 'Upload Resumes', icon: Upload },
    { id: 3, title: 'Preview Files', icon: Eye },
    { id: 4, title: 'Analysis Results', icon: BarChart3 },
    { id: 5, title: 'Filter & Save', icon: Filter },
    { id: 6, title: 'Detailed View', icon: Users }
  ];

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepId: number) => {
    if (stepId <= currentStep || (stepId === 2 && jobDescription.trim()) || 
        (stepId === 3 && selectedFiles.length > 0) || 
        (stepId === 4 && analysisResults) || 
        (stepId === 5 && selectedResumeIndex !== null)) {
      setCurrentStep(stepId);
    }
  };

  const formatDate = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatDetailedDate = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleNewAnalysis = () => {
    setAnalysisResults(null);
    setSelectedFiles([]);
    setJobDescription('');
    setJobTitle('');
    setCompanyName('');
    setSelectedResumeIndex(null);
    setCurrentStep(1);
  };

  const handleExportResults = () => {
    if (!analysisResults) return;
    
    const dataStr = JSON.stringify(analysisResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resume-analysis-${analysisResults.analysis_id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Successful",
      description: "Analysis results have been downloaded as JSON file.",
    });
  };

  // Filter and selection functions
  const getFilteredResults = () => {
    if (!analysisResults?.results) return [];
    
    return analysisResults.results.filter((result: any) => {
      const scoreMatch = filterScore === 'all' || 
        (filterScore === 'high' && result.analysis.overall_score >= 80) ||
        (filterScore === 'medium' && result.analysis.overall_score >= 60 && result.analysis.overall_score < 80) ||
        (filterScore === 'low' && result.analysis.overall_score < 60);
      
      const recommendationMatch = filterRecommendation === 'all' || 
        result.analysis.recommendation === filterRecommendation;
      
      return scoreMatch && recommendationMatch;
    });
  };

  const handleUserSelection = (index: number, checked: boolean) => {
    const newSelected = new Set(selectedUsers);
    if (checked) {
      newSelected.add(index);
    } else {
      newSelected.delete(index);
    }
    setSelectedUsers(newSelected);
  };

  const handleSelectAll = () => {
    const filteredResults = getFilteredResults();
    if (selectedUsers.size === filteredResults.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredResults.map((_, index) => index)));
    }
  };

  const handleSubmitScoringFeedback = async () => {
    if (!userExpectedScore || !scoringFeedback) {
      toast({
        title: "Missing Information",
        description: "Please provide both expected score and feedback.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      const feedbackData = {
        analysis_id: analysisResults?.analysis_id,
        candidate_filename: analysisResults?.results?.[selectedResumeIndex || 0]?.filename,
        job_title: jobTitle,
        job_description: jobDescription,
        ai_score: analysisResults?.results?.[selectedResumeIndex || 0]?.analysis?.overall_score,
        user_expected_score: userExpectedScore,
        feedback: scoringFeedback,
        timestamp: new Date().toISOString()
      };

      const { error } = await supabase
        .from('scoring_feedback')
        .insert([feedbackData]);

      if (error) throw error;

      toast({
        title: "Feedback Submitted",
        description: "Thank you for helping improve our scoring algorithm!",
      });

      setShowScoringFeedback(false);
      setUserExpectedScore('');
      setScoringFeedback('');

    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleSaveSelectedUsers = async () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No users selected",
        description: "Please select at least one user to save.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const filteredResults = getFilteredResults();
      const usersToSave = Array.from(selectedUsers).map(index => {
        const result = filteredResults[index];
        return {
          filename: result.filename,
          company_name: companyName,
          job_title: jobTitle,
          job_description: jobDescription,
          overall_score: result.analysis.overall_score,
          recommendation: result.analysis.recommendation,
          strengths: result.analysis.strengths,
          weaknesses: result.analysis.weaknesses,
          key_highlights: result.analysis.key_highlights,
          reasoning: result.analysis.reasoning,
          analysis_id: analysisResults.analysis_id,
          created_at: new Date().toISOString()
        };
      });

      const { error } = await supabase
        .from('saved_candidates')
        .insert(usersToSave);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Successfully saved ${selectedUsers.size} candidate(s) to database.`,
      });

      setSelectedUsers(new Set());

    } catch (error) {
      console.error('Error saving candidates:', error);
      toast({
        title: "Error",
        description: "Failed to save candidates. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Job description required",
        description: "Please enter a job description to proceed.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one resume file.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsProcessing(true);
      
      // Prepare form data for the API
      const formData = new FormData();
      formData.append('job_description', jobDescription);
      formData.append('company_name', companyName || '');
      
      // Add all selected files
      selectedFiles.forEach(file => {
        formData.append('resume_files', file);
      });

      toast({
        title: "Analysis Started",
        description: "Uploading resumes and starting AI analysis...",
      });

      // Call your backend API
      const response = await fetch('http://127.0.0.1:8000/analyze-resumes', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      console.log('Analysis completed:', result);

      // Store the analysis results
      setAnalysisResults(result);
      setCurrentStep(4); // Move to results step
      
      toast({
        title: "Analysis Complete",
        description: `Successfully analyzed ${result.results?.length || 0} resume(s)`,
      });

      // Store analysis results for display
      if (result.analysis_id) {
        console.log('Analysis ID:', result.analysis_id);
        console.log('Results:', result.results);
        
        if (onAnalysisComplete) {
          onAnalysisComplete(result.analysis_id);
        }
      }

    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Step Navigation Component
  const StepNavigation = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">Resume Analysis</h2>
        <Badge variant="outline" className="text-primary border-primary/50">
          <Brain className="h-4 w-4 mr-2" />
          AI Powered
        </Badge>
      </div>
      
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isClickable = step.id <= currentStep || 
            (step.id === 2 && jobDescription.trim()) || 
            (step.id === 3 && selectedFiles.length > 0) || 
            (step.id === 4 && analysisResults) || 
            (step.id === 5 && selectedResumeIndex !== null);
          
          return (
            <div key={step.id} className="flex items-center">
              <div 
                className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition-colors ${
                  isActive ? 'bg-primary text-primary-foreground' :
                  isCompleted ? 'bg-green-100 text-green-800' :
                  isClickable ? 'bg-muted text-foreground hover:bg-muted/80' :
                  'bg-muted/50 text-muted-foreground cursor-not-allowed'
                }`}
                onClick={() => isClickable && handleStepClick(step.id)}
              >
                <Icon className="h-4 w-4" />
                <span className="font-medium text-sm">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className="w-8 h-px bg-border mx-2" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // Step 1: Company & Job Details
  const Step1CompanyJob = () => (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Company & Job Information</CardTitle>
        <CardDescription className="text-muted-foreground">
          Provide the company details and job description for resume analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companyName" className="text-foreground">Company Name *</Label>
            <IsolatedInput
              id="companyName"
              value={companyName}
              onChange={setCompanyName}
              placeholder="e.g., Tech Corp"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jobTitle" className="text-foreground">Job Title *</Label>
            <IsolatedInput
              id="jobTitle"
              value={jobTitle}
              onChange={setJobTitle}
              placeholder="e.g., Software Engineer"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
              required
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="jobDescription" className="text-foreground">Job Description *</Label>
          <IsolatedTextarea
            id="jobDescription"
            value={jobDescription}
            onChange={setJobDescription}
            placeholder="Enter the complete job description including requirements, responsibilities, and qualifications..."
            rows={8}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            required
          />
        </div>
        
        <div className="flex justify-end">
          <Button 
            onClick={handleNextStep}
            disabled={!companyName.trim() || !jobTitle.trim() || !jobDescription.trim()}
            size="lg"
          >
            Next: Upload Resumes
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Step 2: Upload Resumes
  const Step2Upload = () => (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Upload Resume Files</CardTitle>
        <CardDescription className="text-muted-foreground">
          Select multiple resume files (PDF, DOC, DOCX) to analyze against the job description
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <Upload className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <div className="space-y-3">
            <p className="text-foreground font-medium text-lg">Upload Resume Files</p>
            <p className="text-muted-foreground">PDF, DOC, DOCX files supported</p>
            <p className="text-muted-foreground text-sm">Maximum file size: 10MB per file</p>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <Button
              onClick={() => document.getElementById('file-upload')?.click()}
              variant="outline"
              size="lg"
            >
              <Upload className="h-5 w-5 mr-2" />
              Choose Files
            </Button>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-foreground font-medium">Selected Files ({selectedFiles.length})</h4>
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-foreground font-medium">{file.name}</p>
                      <p className="text-muted-foreground text-sm">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => removeFile(index)}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex justify-between">
          <Button variant="outline" onClick={handlePrevStep}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button 
            onClick={handleNextStep}
            disabled={selectedFiles.length === 0}
            size="lg"
          >
            Next: Preview Files
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Step 3: Preview Files
  const Step3Preview = () => (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Preview Uploaded Files</CardTitle>
        <CardDescription className="text-muted-foreground">
          Review the files before starting the analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-foreground">File Name</th>
                <th className="px-4 py-3 text-left text-foreground">Size</th>
                <th className="px-4 py-3 text-left text-foreground">Type</th>
                <th className="px-4 py-3 text-center text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {selectedFiles.map((file, index) => (
                <tr key={index} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="text-foreground font-medium">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant="outline" className="text-primary border-primary/50">
                      {file.type || 'Unknown'}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Button
                      onClick={() => removeFile(index)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex justify-between">
          <Button variant="outline" onClick={handlePrevStep}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isProcessing || selectedFiles.length === 0}
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="h-5 w-5 mr-2" />
                Start Analysis
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Step 4: Analysis Results
  const Step4Results = () => (
    <Card className="bg-card border border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-foreground">Analysis Results</CardTitle>
            <CardDescription className="text-muted-foreground">
              Analysis ID: {analysisResults?.analysis_id}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleNewAnalysis}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              New Analysis
            </Button>
            <Button
              onClick={handleExportResults}
              variant="outline"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-muted rounded-lg p-4 text-center border border-border">
            <div className="text-2xl font-bold text-primary">{analysisResults?.results?.length || 0}</div>
            <div className="text-muted-foreground text-sm">Total Resumes</div>
          </div>
          <div className="bg-muted rounded-lg p-4 text-center border border-border">
            <div className="text-2xl font-bold text-green-600">
              {analysisResults?.results?.filter((r: any) => r.analysis.recommendation === 'HIRE').length || 0}
            </div>
            <div className="text-muted-foreground text-sm">Recommended</div>
          </div>
          <div className="bg-muted rounded-lg p-4 text-center border border-border">
            <div className="text-2xl font-bold text-yellow-600">
              {analysisResults?.results?.filter((r: any) => r.analysis.recommendation === 'MAYBE').length || 0}
            </div>
            <div className="text-muted-foreground text-sm">Maybe</div>
          </div>
          <div className="bg-muted rounded-lg p-4 text-center border border-border">
            <div className="text-2xl font-bold text-red-600">
              {analysisResults?.results?.filter((r: any) => r.analysis.recommendation === 'REJECT').length || 0}
            </div>
            <div className="text-muted-foreground text-sm">Rejected</div>
          </div>
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-foreground">Resume</th>
                <th className="px-4 py-3 text-center text-foreground">Overall Score</th>
                <th className="px-4 py-3 text-center text-foreground">Match %</th>
                <th className="px-4 py-3 text-center text-foreground">Skills</th>
                <th className="px-4 py-3 text-center text-foreground">Recommendation</th>
                <th className="px-4 py-3 text-center text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {analysisResults?.results?.map((result: any, index: number) => (
                <tr key={index} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <div className="text-foreground font-medium">{result.filename}</div>
                        <div className="text-muted-foreground text-sm">{formatDate(result.timestamp)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="space-y-1">
                      <span className="text-xl font-bold text-primary">
                        {result.analysis.overall_score}%
                      </span>
                      <div className="text-xs text-muted-foreground">
                        Weighted: {result.analysis.weighted_scoring?.total_percentage || 'N/A'}%
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-lg font-medium text-blue-600">
                      {result.analysis.match_percentage || 'N/A'}%
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-foreground">
                        {result.analysis.skills_match}/10
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {result.analysis.matched_skills?.length || 0} matched
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge 
                      variant={result.analysis.recommendation === 'HIRE' ? 'default' : 
                              result.analysis.recommendation === 'MAYBE' ? 'secondary' : 'destructive'}
                    >
                      {result.analysis.recommendation}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Button
                      onClick={() => {
                        setSelectedResumeIndex(index);
                        setCurrentStep(6);
                      }}
                      variant="outline"
                      size="sm"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex justify-between">
          <Button variant="outline" onClick={handlePrevStep}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button 
            onClick={() => setCurrentStep(5)}
            className="bg-primary hover:bg-primary/90"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filter & Save Candidates
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Step 5: Filter & Save
  const Step5Filter = () => {
    const filteredResults = getFilteredResults();
    const isAllSelected = filteredResults.length > 0 && selectedUsers.size === filteredResults.length;

    return (
      <Card className="bg-card border border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Filter & Save Candidates</CardTitle>
              <CardDescription className="text-muted-foreground">
                Filter candidates by score and recommendation, then save selected ones to database
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSaveSelectedUsers}
                disabled={selectedUsers.size === 0 || isSaving}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : `Save Selected (${selectedUsers.size})`}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Filter by Score</Label>
              <Select value={filterScore} onValueChange={setFilterScore}>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select score range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="high">High (80%+)</SelectItem>
                  <SelectItem value="medium">Medium (60-79%)</SelectItem>
                  <SelectItem value="low">Low (&lt;60%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Filter by Recommendation</Label>
              <Select value={filterRecommendation} onValueChange={setFilterRecommendation}>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select recommendation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Recommendations</SelectItem>
                  <SelectItem value="HIRE">Hire</SelectItem>
                  <SelectItem value="MAYBE">Maybe</SelectItem>
                  <SelectItem value="REJECT">Reject</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Summary */}
          <div className="bg-muted rounded-lg p-4 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-foreground font-medium">Filtered Results</h4>
                <p className="text-muted-foreground text-sm">
                  Showing {filteredResults.length} of {analysisResults?.results?.length || 0} candidates
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  className="data-[state=checked]:bg-primary"
                />
                <Label className="text-foreground">Select All</Label>
              </div>
            </div>
          </div>

          {/* Filtered Results Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-foreground">Select</th>
                  <th className="px-4 py-3 text-left text-foreground">Resume</th>
                  <th className="px-4 py-3 text-center text-foreground">Score</th>
                  <th className="px-4 py-3 text-center text-foreground">Recommendation</th>
                  <th className="px-4 py-3 text-center text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result: any, index: number) => (
                  <tr key={index} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-4 text-center">
                      <Checkbox
                        checked={selectedUsers.has(index)}
                        onCheckedChange={(checked) => handleUserSelection(index, checked as boolean)}
                        className="data-[state=checked]:bg-primary"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-foreground font-medium">{result.filename}</div>
                          <div className="text-muted-foreground text-sm">{formatDate(result.timestamp)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`text-xl font-bold ${
                        result.analysis.overall_score >= 80 ? 'text-green-600' :
                        result.analysis.overall_score >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {result.analysis.overall_score}%
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge 
                        variant={result.analysis.recommendation === 'HIRE' ? 'default' : 
                                result.analysis.recommendation === 'MAYBE' ? 'secondary' : 'destructive'}
                      >
                        {result.analysis.recommendation}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Button
                        onClick={() => {
                          setSelectedResumeIndex(index);
                          setCurrentStep(6);
                        }}
                        variant="outline"
                        size="sm"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredResults.length === 0 && (
            <div className="text-center py-8">
              <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No candidates match your filters</h3>
              <p className="text-muted-foreground">
                Try adjusting your filter criteria to see more results.
              </p>
            </div>
          )}
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={handlePrevStep}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Results
            </Button>
            <div className="flex gap-2">
              <Button 
                onClick={() => setCurrentStep(4)} 
                variant="outline"
              >
                Back to All Results
              </Button>
              <Button 
                onClick={handleSaveSelectedUsers}
                disabled={selectedUsers.size === 0 || isSaving}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : `Save ${selectedUsers.size} Selected`}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Step 6: Detailed Analysis
  const Step6Details = () => {
    if (selectedResumeIndex === null || !analysisResults?.results) return null;
    
    const result = analysisResults.results[selectedResumeIndex];
    const analysis = result.analysis;
    
    return (
      <Card className="bg-card border border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Comprehensive Analysis</CardTitle>
              <CardDescription className="text-muted-foreground">
                {result.filename}
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{analysis.overall_score}%</div>
                <div className="text-xs text-muted-foreground">Overall Score</div>
              </div>
              <Badge 
                variant={analysis.recommendation === 'HIRE' ? 'default' : 
                        analysis.recommendation === 'MAYBE' ? 'secondary' : 'destructive'}
                className="text-lg px-4 py-2"
              >
                {analysis.recommendation}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-muted rounded-lg p-4 border border-border text-center">
              <div className="text-2xl font-bold text-blue-600">{analysis.experience_relevance}/10</div>
              <div className="text-sm text-muted-foreground">Experience</div>
            </div>
            <div className="bg-muted rounded-lg p-4 border border-border text-center">
              <div className="text-2xl font-bold text-green-600">{analysis.education_relevance}/10</div>
              <div className="text-sm text-muted-foreground">Education</div>
            </div>
            <div className="bg-muted rounded-lg p-4 border border-border text-center">
              <div className="text-2xl font-bold text-purple-600">{analysis.skills_match}/10</div>
              <div className="text-sm text-muted-foreground">Skills Match</div>
            </div>
            <div className="bg-muted rounded-lg p-4 border border-border text-center">
              <div className="text-2xl font-bold text-orange-600">{analysis.cultural_fit?.score || 'N/A'}/10</div>
              <div className="text-sm text-muted-foreground">Culture Fit</div>
            </div>
          </div>

          {/* Domain Mismatch Warning */}
          {(analysis.overall_score > 40 && analysis.matched_skills?.length === 0) || 
           (analysis.matched_skills?.length > 0 && analysis.matched_skills?.every((skill: any) => 
             !skill.skill_name.toLowerCase().includes('python') && 
             !skill.skill_name.toLowerCase().includes('javascript') &&
             !skill.skill_name.toLowerCase().includes('java') &&
             !skill.skill_name.toLowerCase().includes('react') &&
             !skill.skill_name.toLowerCase().includes('node') &&
             !skill.skill_name.toLowerCase().includes('api')
           ) && jobTitle.toLowerCase().includes('developer')) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-red-600">⚠️</span>
                Potential Domain Mismatch Detected
              </h5>
              <div className="text-sm text-red-800">
                <p className="mb-2">
                  <strong>Warning:</strong> This appears to be a {result.filename.includes('Hardware') || result.filename.includes('hardware') ? 'hardware/embedded' : 'non-software'} resume 
                  for a {jobTitle.toLowerCase().includes('developer') ? 'software development' : jobTitle.toLowerCase()} role.
                </p>
                <p className="mb-2">
                  <strong>Expected Score:</strong> 15-25% (due to different domains)
                </p>
                <p>
                  <strong>Current Score:</strong> {analysis.overall_score}% - This seems too high for a domain mismatch.
                </p>
              </div>
            </div>
          )}

          {/* Scoring Debug Information */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
              <span className="text-yellow-600">🔍</span>
              Scoring Debug Information
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Overall Score:</span>
                    <span className="font-medium text-foreground">{analysis.overall_score}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Match Percentage:</span>
                    <span className="font-medium text-foreground">{analysis.match_percentage || 'N/A'}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Weighted Score:</span>
                    <span className="font-medium text-foreground">{analysis.weighted_scoring?.total_percentage || 'N/A'}%</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Matched Skills:</span>
                    <span className="font-medium text-foreground">{analysis.matched_skills?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Missing Skills:</span>
                    <span className="font-medium text-foreground">{analysis.missing_skills?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Skill Gaps:</span>
                    <span className="font-medium text-foreground">{analysis.skill_gaps?.length || 0}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 p-3 bg-white rounded border border-yellow-200">
              <div className="text-xs text-yellow-800">
                <strong>Job Context:</strong> {jobTitle} at {companyName}
                <br />
                <strong>Issue:</strong> If this score seems incorrect (e.g., hardware resume for Python role getting high score), 
                the AI scoring algorithm may need adjustment. Consider providing feedback to improve accuracy.
              </div>
              
              {/* Specific Analysis for This Case */}
              {result.filename.includes('Hardware') && jobTitle.toLowerCase().includes('python') && analysis.overall_score > 50 && (
                <div className="mt-3 p-3 bg-red-100 rounded border border-red-300">
                  <div className="text-xs text-red-800">
                    <strong>🚨 CRITICAL ISSUE DETECTED:</strong>
                    <br />
                    • Hardware Engineer resume for Python Developer role
                    <br />
                    • Score: {analysis.overall_score}% (should be ~15-25%)
                    <br />
                    • Matched skills: {analysis.matched_skills?.map((s: any) => s.skill_name).join(', ') || 'None'}
                    <br />
                    • Missing core skills: Python, Web frameworks, Databases
                    <br />
                    • <strong>Algorithm Problem:</strong> AI is giving credit for unrelated technical skills
                  </div>
                </div>
              )}
              <div className="mt-3">
                <Button
                  onClick={() => setShowScoringFeedback(true)}
                  variant="outline"
                  size="sm"
                  className="text-yellow-700 border-yellow-300 hover:bg-yellow-100"
                >
                  Provide Scoring Feedback
                </Button>
              </div>
            </div>
          </div>

          {/* Scoring Feedback Modal */}
          {showScoringFeedback && (
            <div className="bg-white border border-red-200 rounded-lg p-4">
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-red-500">📝</span>
                Scoring Accuracy Feedback
              </h5>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-foreground">Current AI Score</Label>
                    <div className="text-lg font-bold text-primary">{analysis.overall_score}%</div>
                  </div>
                  <div>
                    <Label className="text-foreground">What score would you expect?</Label>
                    <Input
                      value={userExpectedScore}
                      onChange={(e) => setUserExpectedScore(e.target.value)}
                      placeholder="e.g., 20%"
                      className="bg-input border-border"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-foreground">Why do you think the score should be different?</Label>
                  <Textarea
                    value={scoringFeedback}
                    onChange={(e) => setScoringFeedback(e.target.value)}
                    placeholder="e.g., This is a hardware engineer resume for a Python developer role. The skills don't match at all, so the score should be much lower..."
                    rows={3}
                    className="bg-input border-border"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSubmitScoringFeedback}
                    disabled={isSubmittingFeedback || !userExpectedScore || !scoringFeedback}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowScoringFeedback(false);
                      setUserExpectedScore('');
                      setScoringFeedback('');
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Key Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-muted rounded-lg p-4 border border-border">
              <h4 className="text-foreground font-medium mb-3">Quick Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Salary Expectation:</span>
                  <span className="text-foreground font-medium">{analysis.salary_expectation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time to Hire:</span>
                  <span className="text-foreground font-medium">{analysis.time_to_hire}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Match %:</span>
                  <span className="text-foreground font-medium">{analysis.match_percentage}%</span>
                </div>
              </div>
            </div>
            
            <div className="bg-muted rounded-lg p-4 border border-border">
              <h4 className="text-foreground font-medium mb-3">Best Fit Roles</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.best_fit_roles?.map((role: string, i: number) => (
                  <Badge key={i} variant="outline" className="text-primary border-primary/50">
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Strengths and Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-green-500">✓</span>
                Strengths
              </h5>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <ul className="text-sm space-y-2">
                  {analysis.strengths?.map((strength: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-green-800">
                      <span className="text-green-500 mt-1">•</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-red-500">⚠</span>
                Areas to Improve
              </h5>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <ul className="text-sm space-y-2">
                  {analysis.weaknesses?.map((weakness: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-red-800">
                      <span className="text-red-500 mt-1">•</span>
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Matched Skills */}
          {analysis.matched_skills && analysis.matched_skills.length > 0 && (
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-blue-500">🎯</span>
                Matched Skills
              </h5>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.matched_skills.map((skill: any, i: number) => (
                    <div key={i} className="bg-white rounded-lg p-3 border border-blue-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-blue-900">{skill.skill_name}</span>
                        <Badge variant={skill.match_strength === 'STRONG' ? 'default' : 'secondary'} className="text-xs">
                          {skill.match_strength}
                        </Badge>
                      </div>
                      <div className="text-xs text-blue-700">
                        <div>Experience: {skill.years_experience}</div>
                        <div className="mt-1 italic">{skill.resume_evidence}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Skill Gaps */}
          {analysis.skill_gaps && analysis.skill_gaps.length > 0 && (
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-yellow-500">📚</span>
                Skill Gaps & Learning Path
              </h5>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.skill_gaps.map((gap: any, i: number) => (
                    <div key={i} className="bg-white rounded-lg p-3 border border-yellow-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-yellow-900">{gap.missing_skill}</span>
                        <Badge variant="outline" className="text-xs">
                          {gap.importance_level}
                        </Badge>
                      </div>
                      <div className="text-xs text-yellow-700">
                        <div>Learning Time: {gap.learning_time}</div>
                        <div className="mt-1 italic">{gap.suggestions}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Weighted Scoring */}
          {analysis.weighted_scoring && (
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-purple-500">📊</span>
                Weighted Scoring Breakdown
              </h5>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {Object.entries(analysis.weighted_scoring).filter(([key]) => key !== 'total_weighted_score' && key !== 'total_percentage').map(([key, score]: [string, any]) => (
                    <div key={key} className="bg-white rounded-lg p-3 border border-purple-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-purple-900">{score.criteria_name}</span>
                        <span className="text-sm text-purple-700">{score.weight_percentage}%</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-purple-700">Score: {score.score}/5</span>
                        <span className="text-sm font-medium text-purple-900">Weighted: {score.weighted_score}</span>
                      </div>
                      <div className="text-xs text-purple-600 italic">{score.candidate_evidence}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-lg p-4 border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-900 mb-1">
                    {analysis.weighted_scoring.total_percentage}%
                  </div>
                  <div className="text-sm text-purple-700">Total Weighted Score: {analysis.weighted_scoring.total_weighted_score}/5</div>
                </div>
              </div>
            </div>
          )}

          {/* Interview Questions */}
          {analysis.interview_questions && analysis.interview_questions.length > 0 && (
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-indigo-500">❓</span>
                Suggested Interview Questions
              </h5>
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <ul className="space-y-3">
                  {analysis.interview_questions.map((question: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-indigo-800">
                      <span className="text-indigo-500 mt-1 font-bold">{i + 1}.</span>
                      <span className="text-sm">{question}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Risk Factors & Improvement Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analysis.risk_factors && analysis.risk_factors.length > 0 && (
              <div>
                <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                  <span className="text-red-500">⚠️</span>
                  Risk Factors
                </h5>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <ul className="text-sm space-y-2">
                    {analysis.risk_factors.map((risk: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-red-800">
                        <span className="text-red-500 mt-1">•</span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            
            {analysis.improvement_suggestions && analysis.improvement_suggestions.length > 0 && (
              <div>
                <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                  <span className="text-green-500">💡</span>
                  Improvement Suggestions
                </h5>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <ul className="text-sm space-y-2">
                    {analysis.improvement_suggestions.map((suggestion: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-green-800">
                        <span className="text-green-500 mt-1">•</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Cultural Fit */}
          {analysis.cultural_fit && (
            <div>
              <h5 className="text-foreground font-medium mb-3 flex items-center gap-2">
                <span className="text-teal-500">🤝</span>
                Cultural Fit Assessment
              </h5>
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold text-teal-900">{analysis.cultural_fit.score}/10</span>
                  <Badge variant="outline" className="text-teal-700 border-teal-300">Cultural Fit Score</Badge>
                </div>
                <p className="text-sm text-teal-800">{analysis.cultural_fit.explanation}</p>
              </div>
            </div>
          )}
          
          {/* Reasoning */}
          <div>
            <h5 className="text-foreground font-medium mb-3">Final Recommendation & Reasoning</h5>
            <div className="bg-muted rounded-lg p-4 border border-border">
              <p className="text-muted-foreground leading-relaxed">{analysis.reasoning}</p>
            </div>
          </div>
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setCurrentStep(5)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Filter
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => {
                const nextIndex = selectedResumeIndex + 1;
                if (nextIndex < analysisResults.results.length) {
                  setSelectedResumeIndex(nextIndex);
                }
              }} disabled={selectedResumeIndex >= analysisResults.results.length - 1}>
                Next Resume
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <StepNavigation />
      <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
        <Step1CompanyJob />
      </div>
      <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
        <Step2Upload />
      </div>
      <div style={{ display: currentStep === 3 ? 'block' : 'none' }}>
        <Step3Preview />
      </div>
      <div style={{ display: currentStep === 4 ? 'block' : 'none' }}>
        <Step4Results />
      </div>
      <div style={{ display: currentStep === 5 ? 'block' : 'none' }}>
        <Step5Filter />
      </div>
      <div style={{ display: currentStep === 6 ? 'block' : 'none' }}>
        <Step6Details />
      </div>
    </div>
  );
};
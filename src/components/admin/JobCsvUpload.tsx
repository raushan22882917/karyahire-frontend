import React, { useState, useRef } from 'react';
import {
  Upload,
  Download,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  Trash2,
  Plus,
  Save,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface JobData {
  title: string;
  company: string;
  location: string;
  job_type: string;
  experience_level: string;
  salary_min?: number;
  salary_max?: number;
  description: string;
  requirements: string;
  skills_required: string;
  benefits: string;
  application_deadline?: string;
  is_remote: boolean;
  is_active: boolean;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const JobCsvUpload = () => {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<JobData[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewData, setPreviewData] = useState<JobData[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // CSV Template structure
  const csvTemplate = [
    {
      title: "Senior React Developer",
      company: "TechCorp Inc",
      location: "San Francisco, CA",
      job_type: "full-time",
      experience_level: "senior",
      salary_min: 120000,
      salary_max: 150000,
      description: "We are looking for a senior React developer to join our team...",
      requirements: "5+ years of React experience, TypeScript knowledge, team leadership skills",
      skills_required: "React,TypeScript,JavaScript,HTML,CSS,Node.js",
      benefits: "Health insurance, 401k, flexible hours, remote work",
      application_deadline: "2024-02-15",
      is_remote: true,
      is_active: true
    },
    {
      title: "Frontend Developer",
      company: "StartupXYZ",
      location: "New York, NY",
      job_type: "full-time",
      experience_level: "mid-level",
      salary_min: 80000,
      salary_max: 100000,
      description: "Join our growing startup as a frontend developer...",
      requirements: "3+ years of frontend development, Vue.js experience preferred",
      skills_required: "Vue.js,JavaScript,HTML,CSS,API Integration",
      benefits: "Equity, health insurance, unlimited PTO",
      application_deadline: "2024-02-20",
      is_remote: false,
      is_active: true
    }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      setValidationErrors([]);
      setCsvData([]);
      setPreviewData([]);
      setShowPreview(false);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a valid CSV file.",
        variant: "destructive",
      });
    }
  };

  const parseCSV = (csvText: string): JobData[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data: JobData[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row: any = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        // Convert string values to appropriate types
        const jobData: JobData = {
          title: row.title || '',
          company: row.company || '',
          location: row.location || '',
          job_type: row.job_type || 'full-time',
          experience_level: row.experience_level || 'mid-level',
          salary_min: row.salary_min ? parseInt(row.salary_min) : undefined,
          salary_max: row.salary_max ? parseInt(row.salary_max) : undefined,
          description: row.description || '',
          requirements: row.requirements || '',
          skills_required: row.skills_required || '',
          benefits: row.benefits || '',
          application_deadline: row.application_deadline || undefined,
          is_remote: row.is_remote === 'true' || row.is_remote === true,
          is_active: row.is_active === 'true' || row.is_active === true
        };

        data.push(jobData);
      }
    }

    return data;
  };

  const validateJobData = (data: JobData[]): ValidationError[] => {
    const errors: ValidationError[] = [];

    data.forEach((job, index) => {
      const row = index + 2; // +2 because CSV starts from row 2 (after header)

      if (!job.title.trim()) {
        errors.push({ row, field: 'title', message: 'Job title is required' });
      }

      if (!job.company.trim()) {
        errors.push({ row, field: 'company', message: 'Company name is required' });
      }

      if (!job.location.trim()) {
        errors.push({ row, field: 'location', message: 'Location is required' });
      }

      if (!job.description.trim()) {
        errors.push({ row, field: 'description', message: 'Job description is required' });
      }

      if (!job.requirements.trim()) {
        errors.push({ row, field: 'requirements', message: 'Job requirements are required' });
      }

      if (!job.skills_required.trim()) {
        errors.push({ row, field: 'skills_required', message: 'Required skills are required' });
      }

      if (job.salary_min && job.salary_max && job.salary_min > job.salary_max) {
        errors.push({ row, field: 'salary', message: 'Minimum salary cannot be greater than maximum salary' });
      }

      if (job.application_deadline) {
        const deadline = new Date(job.application_deadline);
        if (isNaN(deadline.getTime())) {
          errors.push({ row, field: 'application_deadline', message: 'Invalid date format' });
        }
      }
    });

    return errors;
  };

  const handleProcessCSV = async () => {
    if (!csvFile) return;

    setIsProcessing(true);
    setUploadProgress(0);

    try {
      const csvText = await csvFile.text();
      const parsedData = parseCSV(csvText);
      const errors = validateJobData(parsedData);

      setCsvData(parsedData);
      setValidationErrors(errors);
      setPreviewData(parsedData.slice(0, 5)); // Show first 5 rows for preview
      setShowPreview(true);

      if (errors.length > 0) {
        toast({
          title: "Validation Errors",
          description: `Found ${errors.length} validation errors. Please fix them before uploading.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "CSV Processed",
          description: `Successfully processed ${parsedData.length} job records.`,
        });
      }

    } catch (error) {
      console.error('Error processing CSV:', error);
      toast({
        title: "Processing Error",
        description: "Failed to process CSV file. Please check the format.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setUploadProgress(100);
    }
  };

  const handleUploadToDatabase = async () => {
    if (csvData.length === 0 || validationErrors.length > 0) {
      toast({
        title: "Cannot Upload",
        description: "Please fix validation errors before uploading.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const batchSize = 10;
      const totalBatches = Math.ceil(csvData.length / batchSize);
      let uploadedCount = 0;

      for (let i = 0; i < totalBatches; i++) {
        const batch = csvData.slice(i * batchSize, (i + 1) * batchSize);
        
        const { error } = await supabase
          .from('jobs')
          .insert(batch);

        if (error) {
          throw error;
        }

        uploadedCount += batch.length;
        setUploadProgress((uploadedCount / csvData.length) * 100);
      }

      toast({
        title: "Upload Successful",
        description: `Successfully uploaded ${uploadedCount} job records to the database.`,
      });

      // Reset form
      setCsvFile(null);
      setCsvData([]);
      setValidationErrors([]);
      setPreviewData([]);
      setShowPreview(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error: any) {
      console.error('Error uploading to database:', error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload jobs to database.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const downloadTemplate = () => {
    const headers = [
      'title', 'company', 'location', 'job_type', 'experience_level',
      'salary_min', 'salary_max', 'description', 'requirements',
      'skills_required', 'benefits', 'application_deadline', 'is_remote', 'is_active'
    ];

    const csvContent = [
      headers.join(','),
      ...csvTemplate.map(job => [
        `"${job.title}"`,
        `"${job.company}"`,
        `"${job.location}"`,
        `"${job.job_type}"`,
        `"${job.experience_level}"`,
        job.salary_min || '',
        job.salary_max || '',
        `"${job.description}"`,
        `"${job.requirements}"`,
        `"${job.skills_required}"`,
        `"${job.benefits}"`,
        job.application_deadline || '',
        job.is_remote,
        job.is_active
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'job_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Template Downloaded",
      description: "Job posting CSV template has been downloaded.",
    });
  };

  const getFieldError = (row: number, field: string) => {
    return validationErrors.find(error => error.row === row && error.field === field);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-800/20 to-blue-700/20 border border-blue-600/30 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Upload className="h-6 w-6 text-blue-400" />
              Job Postings CSV Upload
            </h1>
            <p className="text-gray-300 mt-1">Upload job postings in bulk using CSV format</p>
          </div>
          <Button onClick={downloadTemplate} className="bg-green-600 hover:bg-green-700">
            <Download className="h-4 w-4 mr-2" />
            Download Template
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <FileText className="h-5 w-5 mr-2 text-blue-400" />
              Upload CSV File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="csvFile" className="text-gray-300">Select CSV File</Label>
              <Input
                ref={fileInputRef}
                id="csvFile"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="bg-gray-700/50 border-gray-600 text-white"
              />
            </div>

            {csvFile && (
              <div className="p-4 bg-gray-700/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-400" />
                    <span className="text-white">{csvFile.name}</span>
                    <Badge variant="outline" className="text-gray-300">
                      {(csvFile.size / 1024).toFixed(1)} KB
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCsvFile(null);
                      setCsvData([]);
                      setValidationErrors([]);
                      setPreviewData([]);
                      setShowPreview(false);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleProcessCSV}
                disabled={!csvFile || isProcessing}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Eye className="h-4 w-4 mr-2" />
                )}
                {isProcessing ? 'Processing...' : 'Process CSV'}
              </Button>
            </div>

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-300">
                  <span>Processing CSV...</span>
                  <span>{uploadProgress.toFixed(0)}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Validation Results */}
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-green-400" />
              Validation Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {csvData.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Total Records:</span>
                  <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                    {csvData.length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Validation Errors:</span>
                  <Badge 
                    className={
                      validationErrors.length === 0 
                        ? "bg-green-500/20 text-green-400 border-green-500/30"
                        : "bg-red-500/20 text-red-400 border-red-500/30"
                    }
                  >
                    {validationErrors.length}
                  </Badge>
                </div>
              </div>
            )}

            {validationErrors.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                <h4 className="text-sm font-medium text-gray-300">Errors:</h4>
                {validationErrors.slice(0, 10).map((error, index) => (
                  <div key={index} className="p-2 bg-red-500/10 border border-red-500/20 rounded text-sm">
                    <div className="text-red-400">Row {error.row}: {error.field}</div>
                    <div className="text-gray-300">{error.message}</div>
                  </div>
                ))}
                {validationErrors.length > 10 && (
                  <div className="text-sm text-gray-400">
                    ... and {validationErrors.length - 10} more errors
                  </div>
                )}
              </div>
            )}

            {csvData.length > 0 && validationErrors.length === 0 && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm">All records are valid and ready for upload</span>
                </div>
              </div>
            )}

            {csvData.length > 0 && (
              <Button
                onClick={handleUploadToDatabase}
                disabled={validationErrors.length > 0 || isUploading}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {isUploading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                {isUploading ? 'Uploading...' : 'Upload to Database'}
              </Button>
            )}

            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-300">
                  <span>Uploading to database...</span>
                  <span>{uploadProgress.toFixed(0)}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      {showPreview && previewData.length > 0 && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Eye className="h-5 w-5 mr-2 text-purple-400" />
              Data Preview (First 5 Records)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left p-2 text-gray-300">Title</th>
                    <th className="text-left p-2 text-gray-300">Company</th>
                    <th className="text-left p-2 text-gray-300">Location</th>
                    <th className="text-left p-2 text-gray-300">Type</th>
                    <th className="text-left p-2 text-gray-300">Remote</th>
                    <th className="text-left p-2 text-gray-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((job, index) => (
                    <tr key={index} className="border-b border-gray-700/50">
                      <td className="p-2 text-white">{job.title}</td>
                      <td className="p-2 text-gray-300">{job.company}</td>
                      <td className="p-2 text-gray-300">{job.location}</td>
                      <td className="p-2 text-gray-300">{job.job_type}</td>
                      <td className="p-2">
                        <Badge 
                          className={
                            job.is_remote 
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                          }
                        >
                          {job.is_remote ? 'Yes' : 'No'}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Badge 
                          className={
                            job.is_active 
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-red-500/20 text-red-400 border-red-500/30"
                          }
                        >
                          {job.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default JobCsvUpload;

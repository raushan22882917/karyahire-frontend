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
  X,
  GraduationCap,
  Calendar,
  MapPin,
  Building,
  Clock,
  DollarSign
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface InternshipData {
  title: string;
  company: string;
  location: string;
  internship_type: string;
  duration: string;
  start_date?: string;
  end_date?: string;
  stipend_min?: number;
  stipend_max?: number;
  description: string;
  requirements: string;
  skills_required: string;
  benefits: string;
  application_deadline?: string;
  is_remote: boolean;
  is_active: boolean;
  department?: string;
  work_mode: string;
  experience_level: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const InternshipCsvUpload = () => {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<InternshipData[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewData, setPreviewData] = useState<InternshipData[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // CSV Template structure for internships
  const csvTemplate = [
    {
      title: "Software Development Intern",
      company: "TechCorp Inc",
      location: "San Francisco, CA",
      internship_type: "summer",
      duration: "3 months",
      start_date: "2024-06-01",
      end_date: "2024-08-31",
      stipend_min: 3000,
      stipend_max: 5000,
      description: "Join our development team as a software intern and work on real projects...",
      requirements: "Currently pursuing Computer Science degree, basic programming knowledge",
      skills_required: "Python,JavaScript,HTML,CSS,SQL",
      benefits: "Mentorship, networking opportunities, certificate of completion",
      application_deadline: "2024-04-15",
      is_remote: false,
      is_active: true,
      department: "Engineering",
      work_mode: "hybrid",
      experience_level: "beginner"
    },
    {
      title: "Marketing Intern",
      company: "StartupXYZ",
      location: "New York, NY",
      internship_type: "part-time",
      duration: "6 months",
      start_date: "2024-03-01",
      end_date: "2024-08-31",
      stipend_min: 2000,
      stipend_max: 3000,
      description: "Assist our marketing team with social media campaigns and content creation...",
      requirements: "Marketing or Communications major, social media experience preferred",
      skills_required: "Social Media Marketing,Content Creation,Analytics,Communication",
      benefits: "Portfolio building, industry exposure, flexible schedule",
      application_deadline: "2024-02-20",
      is_remote: true,
      is_active: true,
      department: "Marketing",
      work_mode: "remote",
      experience_level: "beginner"
    },
    {
      title: "Data Science Intern",
      company: "DataTech Solutions",
      location: "Austin, TX",
      internship_type: "full-time",
      duration: "4 months",
      start_date: "2024-05-15",
      end_date: "2024-09-15",
      stipend_min: 4000,
      stipend_max: 6000,
      description: "Work with our data science team on machine learning projects and data analysis...",
      requirements: "Statistics/Mathematics background, Python programming experience",
      skills_required: "Python,R,SQL,Machine Learning,Statistics,Data Visualization",
      benefits: "Research opportunities, publication support, conference attendance",
      application_deadline: "2024-04-01",
      is_remote: false,
      is_active: true,
      department: "Data Science",
      work_mode: "on-site",
      experience_level: "intermediate"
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

  const parseCSV = (csvText: string): InternshipData[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data: InternshipData[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row: any = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        // Convert string values to appropriate types
        const internshipData: InternshipData = {
          title: row.title || '',
          company: row.company || '',
          location: row.location || '',
          internship_type: row.internship_type || 'summer',
          duration: row.duration || '',
          start_date: row.start_date || undefined,
          end_date: row.end_date || undefined,
          stipend_min: row.stipend_min ? parseInt(row.stipend_min) : undefined,
          stipend_max: row.stipend_max ? parseInt(row.stipend_max) : undefined,
          description: row.description || '',
          requirements: row.requirements || '',
          skills_required: row.skills_required || '',
          benefits: row.benefits || '',
          application_deadline: row.application_deadline || undefined,
          is_remote: row.is_remote === 'true' || row.is_remote === true,
          is_active: row.is_active === 'true' || row.is_active === true,
          department: row.department || '',
          work_mode: row.work_mode || 'hybrid',
          experience_level: row.experience_level || 'beginner'
        };

        data.push(internshipData);
      }
    }

    return data;
  };

  const validateInternshipData = (data: InternshipData[]): ValidationError[] => {
    const errors: ValidationError[] = [];

    data.forEach((internship, index) => {
      const row = index + 2; // +2 because CSV starts from row 2 (after header)

      if (!internship.title.trim()) {
        errors.push({ row, field: 'title', message: 'Internship title is required' });
      }

      if (!internship.company.trim()) {
        errors.push({ row, field: 'company', message: 'Company name is required' });
      }

      if (!internship.location.trim()) {
        errors.push({ row, field: 'location', message: 'Location is required' });
      }

      if (!internship.description.trim()) {
        errors.push({ row, field: 'description', message: 'Internship description is required' });
      }

      if (!internship.requirements.trim()) {
        errors.push({ row, field: 'requirements', message: 'Requirements are required' });
      }

      if (!internship.skills_required.trim()) {
        errors.push({ row, field: 'skills_required', message: 'Required skills are required' });
      }

      if (!internship.duration.trim()) {
        errors.push({ row, field: 'duration', message: 'Duration is required' });
      }

      if (internship.stipend_min && internship.stipend_max && internship.stipend_min > internship.stipend_max) {
        errors.push({ row, field: 'stipend', message: 'Minimum stipend cannot be greater than maximum stipend' });
      }

      if (internship.start_date) {
        const startDate = new Date(internship.start_date);
        if (isNaN(startDate.getTime())) {
          errors.push({ row, field: 'start_date', message: 'Invalid start date format' });
        }
      }

      if (internship.end_date) {
        const endDate = new Date(internship.end_date);
        if (isNaN(endDate.getTime())) {
          errors.push({ row, field: 'end_date', message: 'Invalid end date format' });
        }
      }

      if (internship.start_date && internship.end_date) {
        const startDate = new Date(internship.start_date);
        const endDate = new Date(internship.end_date);
        if (startDate >= endDate) {
          errors.push({ row, field: 'dates', message: 'Start date must be before end date' });
        }
      }

      if (internship.application_deadline) {
        const deadline = new Date(internship.application_deadline);
        if (isNaN(deadline.getTime())) {
          errors.push({ row, field: 'application_deadline', message: 'Invalid application deadline format' });
        }
      }

      // Validate internship_type
      const validTypes = ['summer', 'winter', 'part-time', 'full-time', 'co-op'];
      if (internship.internship_type && !validTypes.includes(internship.internship_type)) {
        errors.push({ row, field: 'internship_type', message: 'Invalid internship type' });
      }

      // Validate work_mode
      const validWorkModes = ['remote', 'on-site', 'hybrid'];
      if (internship.work_mode && !validWorkModes.includes(internship.work_mode)) {
        errors.push({ row, field: 'work_mode', message: 'Invalid work mode' });
      }

      // Validate experience_level
      const validLevels = ['beginner', 'intermediate', 'advanced'];
      if (internship.experience_level && !validLevels.includes(internship.experience_level)) {
        errors.push({ row, field: 'experience_level', message: 'Invalid experience level' });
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
      const errors = validateInternshipData(parsedData);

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
          description: `Successfully processed ${parsedData.length} internship records.`,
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
          .from('internships')
          .insert(batch);

        if (error) {
          throw error;
        }

        uploadedCount += batch.length;
        setUploadProgress((uploadedCount / csvData.length) * 100);
      }

      toast({
        title: "Upload Successful",
        description: `Successfully uploaded ${uploadedCount} internship records to the database.`,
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
        description: error.message || "Failed to upload internships to database.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const downloadTemplate = () => {
    const headers = [
      'title', 'company', 'location', 'internship_type', 'duration',
      'start_date', 'end_date', 'stipend_min', 'stipend_max', 'description',
      'requirements', 'skills_required', 'benefits', 'application_deadline',
      'is_remote', 'is_active', 'department', 'work_mode', 'experience_level'
    ];

    const csvContent = [
      headers.join(','),
      ...csvTemplate.map(internship => [
        `"${internship.title}"`,
        `"${internship.company}"`,
        `"${internship.location}"`,
        `"${internship.internship_type}"`,
        `"${internship.duration}"`,
        internship.start_date || '',
        internship.end_date || '',
        internship.stipend_min || '',
        internship.stipend_max || '',
        `"${internship.description}"`,
        `"${internship.requirements}"`,
        `"${internship.skills_required}"`,
        `"${internship.benefits}"`,
        internship.application_deadline || '',
        internship.is_remote,
        internship.is_active,
        `"${internship.department || ''}"`,
        `"${internship.work_mode}"`,
        `"${internship.experience_level}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'internship_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Template Downloaded",
      description: "Internship CSV template has been downloaded.",
    });
  };

  const getFieldError = (row: number, field: string) => {
    return validationErrors.find(error => error.row === row && error.field === field);
  };

  const getInternshipTypeColor = (type: string) => {
    switch (type) {
      case 'summer': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'winter': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'part-time': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'full-time': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'co-op': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getWorkModeColor = (mode: string) => {
    switch (mode) {
      case 'remote': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'on-site': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'hybrid': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-800/20 to-purple-700/20 border border-purple-600/30 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-purple-400" />
              Internship CSV Upload
            </h1>
            <p className="text-gray-300 mt-1">Upload internship opportunities in bulk using CSV format</p>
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
              <FileText className="h-5 w-5 mr-2 text-purple-400" />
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
                    <FileText className="h-4 w-4 text-purple-400" />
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
                className="flex-1 bg-purple-600 hover:bg-purple-700"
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
                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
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
                    <th className="text-left p-2 text-gray-300">Type</th>
                    <th className="text-left p-2 text-gray-300">Duration</th>
                    <th className="text-left p-2 text-gray-300">Work Mode</th>
                    <th className="text-left p-2 text-gray-300">Stipend</th>
                    <th className="text-left p-2 text-gray-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((internship, index) => (
                    <tr key={index} className="border-b border-gray-700/50">
                      <td className="p-2 text-white">{internship.title}</td>
                      <td className="p-2 text-gray-300">{internship.company}</td>
                      <td className="p-2">
                        <Badge className={getInternshipTypeColor(internship.internship_type)}>
                          {internship.internship_type}
                        </Badge>
                      </td>
                      <td className="p-2 text-gray-300">{internship.duration}</td>
                      <td className="p-2">
                        <Badge className={getWorkModeColor(internship.work_mode)}>
                          {internship.work_mode}
                        </Badge>
                      </td>
                      <td className="p-2 text-gray-300">
                        {internship.stipend_min && internship.stipend_max 
                          ? `$${internship.stipend_min}-${internship.stipend_max}`
                          : internship.stipend_min 
                            ? `$${internship.stipend_min}+`
                            : 'Unpaid'
                        }
                      </td>
                      <td className="p-2">
                        <Badge 
                          className={
                            internship.is_active 
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-red-500/20 text-red-400 border-red-500/30"
                          }
                        >
                          {internship.is_active ? 'Active' : 'Inactive'}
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

export default InternshipCsvUpload;

import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useResumeAnalyses, useUploadResume } from "@/hooks/useResumeAnalysis";
import { useSubscription } from '@/hooks/useSubscription';

interface ResumeUploadSectionProps {
  onUpgradeClick: () => void;
}

const ResumeUploadSection: React.FC<ResumeUploadSectionProps> = ({ onUpgradeClick }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { analyses = [] } = useResumeAnalyses();
  const { hasActiveSubscription } = useSubscription();
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  
  const uploadResume = useUploadResume();

  // Free tier limits
  const FREE_TIER_LIMITS = {
    resumeAnalysis: 2,
    autoApply: 1
  };
  
  const hasReachedResumeLimit = !hasActiveSubscription && analyses.length >= FREE_TIER_LIMITS.resumeAnalysis;
  const remainingResumeAnalyses = Math.max(0, FREE_TIER_LIMITS.resumeAnalysis - analyses.length);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFiles(file);
    }
  };

  const handleFiles = async (file: File) => {
    // Check file type
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid file type (PDF, DOC, or DOCX)');
      return;
    }

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    // Check if user has reached the limit
    if (hasReachedResumeLimit) {
      setError(`Free tier allows only ${FREE_TIER_LIMITS.resumeAnalysis} resume analyses. Please upgrade to continue.`);
      setShowUpgradePrompt(true);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadComplete(false);
    setError(null);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    try {
      await uploadResume.mutateAsync(file);
      clearInterval(interval);
      setUploadProgress(100);
      setUploadComplete(true);
      
      toast({
        title: "Resume uploaded successfully",
        description: "Your resume is being analyzed...",
      });
      
      // Reset after successful upload
      setTimeout(() => {
        setUploadComplete(false);
        setUploadProgress(0);
        // Clear the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 2000);
    } catch (error) {
      clearInterval(interval);
      const errorMessage = error instanceof Error ? error.message : "Failed to upload resume. Please try again.";
      setError(errorMessage);
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpgradePromptClose = () => {
    setShowUpgradePrompt(false);
  };

  if (!user) return null;

  return (
    <div>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".pdf,.doc,.docx"
        className="hidden"
        disabled={isUploading || hasReachedResumeLimit}
      />

      {/* Remaining analyses counter for free users */}
      {!hasActiveSubscription && (
        <div className="mb-4 p-3 bg-orange-900/40 border border-orange-700/40 rounded-lg backdrop-blur-sm">
          <div className="flex items-center gap-2 text-orange-100">
            <AlertCircle className="h-4 w-4 text-orange-400" />
            <span className="text-sm font-medium">
              Free Plan: {analyses.length}/{FREE_TIER_LIMITS.resumeAnalysis} resume analyses used
            </span>
          </div>
          {hasReachedResumeLimit && (
            <p className="text-xs text-orange-300 mt-1">
              Upgrade to continue analyzing resumes
            </p>
          )}
        </div>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive 
            ? 'border-orange-500 bg-orange-900/20' 
            : hasReachedResumeLimit 
              ? 'border-gray-700/50 bg-gray-800/30 opacity-70 cursor-not-allowed' 
              : 'border-gray-700 bg-gray-800/50 hover:bg-gray-800/80 hover:border-orange-500/50 cursor-pointer'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !hasReachedResumeLimit && !isUploading && fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center space-y-3">
          <Upload className={`h-12 w-12 ${hasReachedResumeLimit ? 'text-gray-600' : 'text-orange-600'}`} />
          <div className="space-y-1">
            <p className="text-sm text-gray-300">
              {hasReachedResumeLimit ? (
                'Upgrade to upload more resumes'
              ) : (
                'Drag & drop your resume here, or click to browse'
              )}
            </p>
            <p className="text-xs text-gray-400">
              PDF, DOCX, or DOC (max 5MB)
            </p>
          </div>
        
          {/* Progress Bar */}
          {(isUploading || uploadComplete) && (
            <div className="w-full max-w-md pt-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{isUploading ? 'Uploading...' : 'Complete!'}</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-orange-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* File Info */}
          {fileInputRef.current?.files?.[0] && !isUploading && !uploadComplete && (
            <div className="mt-4 p-3 bg-gray-700/50 rounded-lg w-full max-w-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-orange-400" />
                  <span className="text-sm text-gray-300 truncate max-w-xs">
                    {fileInputRef.current.files[0].name}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {(fileInputRef.current.files[0].size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
          )}
          
          {/* Error Message */}
          {error && !isUploading && !uploadComplete && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          
          {/* Upload Button */}
          {!isUploading && !uploadComplete && (
            <div className="mt-6">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={hasReachedResumeLimit || isUploading}
                className={`w-40 ${hasReachedResumeLimit ? 'opacity-50 cursor-not-allowed' : ''}`}
                variant={hasReachedResumeLimit ? 'outline' : 'default'}
              >
                {hasReachedResumeLimit ? 'Limit Reached' : 'Select File'}
              </Button>
              {hasReachedResumeLimit && (
                <div className="mt-4 p-4 bg-gray-800/50 border border-orange-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-lg font-bold text-orange-100 mb-2">
                        Resume Analysis Limit Reached
                      </h3>
                      <p className="text-sm text-orange-100/80 mb-4">
                        You've analyzed {analyses.length} resumes on your free plan (limit: {FREE_TIER_LIMITS.resumeAnalysis}).
                        Upgrade to analyze unlimited resumes and get AI-powered insights.
                      </p>
                      
                      <div className="space-y-4 mb-4">
                        <div className="border border-orange-500/20 rounded-lg p-3 bg-orange-900/20">
                          <h4 className="font-semibold text-orange-200 text-sm mb-2">PREMIUM FEATURES</h4>
                          <ul className="text-sm text-orange-100/80 space-y-1.5">
                            <li className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              Unlimited resume analysis
                            </li>
                            <li className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              Advanced AI insights
                            </li>
                            <li className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              ATS optimization tips
                            </li>
                            <li className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              Export analysis reports
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 mt-4">
                        <Button 
                          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                          onClick={onUpgradeClick}
                        >
                          Upgrade to Premium
                        </Button>
                        <Button 
                          variant="outline" 
                          className="text-orange-100 border-orange-500/50 hover:bg-orange-900/30"
                          onClick={handleUpgradePromptClose}
                        >
                          Maybe Later
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeUploadSection;

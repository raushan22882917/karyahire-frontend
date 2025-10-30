import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, AlertCircle, CheckCircle, XCircle, Trash2, Award } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useResumeAnalyses } from "@/hooks/useResumeAnalysis";

const ResumeAnalysesList = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { analyses = [], isLoading, deleteAnalysis, refetch } = useResumeAnalyses();

  const handleDelete = async (analysisId: string) => {
    try {
      await deleteAnalysis(analysisId);
      await refetch(); // Refresh the list after deletion
      toast({
        title: "Analysis deleted",
        description: "Resume analysis has been removed.",
      });
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Failed to delete analysis.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) return null;
  if (isLoading) return <div className="text-center py-4">Loading analyses...</div>;

  if (analyses.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium mb-2">No resume analyses yet</p>
          <p className="text-sm text-muted-foreground">Upload your first resume to get started with AI-powered analysis.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Recent Analyses</h3>
      {analyses.map((analysis) => (
        <Card key={analysis.id}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">{analysis.file_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(analysis.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(analysis.analysis_status)}>
                  {getStatusIcon(analysis.analysis_status)}
                  <span className="ml-1 capitalize">{analysis.analysis_status}</span>
                </Badge>
                {analysis.analysis_status === 'completed' && analysis.analysis_data?.ats_score && (
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-500" />
                    <span className="text-sm font-medium">{analysis.analysis_data.ats_score}%</span>
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(analysis.id)}
                  disabled={deleteAnalysis.isPending}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
            {analysis.analysis_status === 'failed' && analysis.error_message && (
              <p className="text-sm text-red-600 mt-2">{analysis.error_message}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ResumeAnalysesList;

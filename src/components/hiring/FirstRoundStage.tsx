import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Send, ArrowRight } from "lucide-react";
import { Candidate } from "@/hooks/useHiringProcess";
import { useNavigate } from "react-router-dom";

interface FirstRoundStageProps {
  candidates: Candidate[];
  onMoveToNext: (applicationId: string, currentStatus: string) => void;
  isLoading: boolean;
}

export const FirstRoundStage = ({ candidates, onMoveToNext, isLoading }: FirstRoundStageProps) => {
  const navigate = useNavigate();
  const reviewedCandidates = candidates.filter(c => c.status === 'reviewed');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          First Round - Set Questions
          <Badge variant="secondary">{reviewedCandidates.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-3">
            <Button 
              className="flex-1"
              onClick={() => navigate("/test-questions")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Question Set
            </Button>
          </div>
          
          {reviewedCandidates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No candidates ready for first round</p>
              <p className="text-sm">Move candidates from screening to see them here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviewedCandidates.map(candidate => (
                <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-medium">{candidate.full_name}</h4>
                    <p className="text-sm text-muted-foreground">{candidate.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Position: {candidate.job_title}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">Ready for Questions</Badge>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="mr-2"
                    >
                      <Send className="mr-1 h-3 w-3" />
                      Send Questions
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => onMoveToNext(candidate.id, candidate.status)}
                      disabled={isLoading}
                    >
                      Pass to Interview
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
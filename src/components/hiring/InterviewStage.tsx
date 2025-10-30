import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Calendar, ArrowRight } from "lucide-react";
import { Candidate } from "@/hooks/useHiringProcess";
import { useNavigate } from "react-router-dom";

interface InterviewStageProps {
  candidates: Candidate[];
  onMoveToNext: (applicationId: string, currentStatus: string) => void;
  isLoading: boolean;
}

export const InterviewStage = ({ candidates, onMoveToNext, isLoading }: InterviewStageProps) => {
  const navigate = useNavigate();
  const interviewCandidates = candidates.filter(c => c.status === 'interview');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Interview Round - Cleared First Round
          <Badge variant="secondary">{interviewCandidates.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {interviewCandidates.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No candidates in interview stage</p>
            <p className="text-sm">Candidates who pass first round will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {interviewCandidates.map(candidate => (
              <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium">{candidate.full_name}</h4>
                  <p className="text-sm text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Position: {candidate.job_title}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-green-600 border-green-200">
                      First Round Cleared
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => navigate(`/schedule-interview/${candidate.user_id}`)}
                    className="mr-2"
                  >
                    <Calendar className="mr-1 h-3 w-3" />
                    Schedule Interview
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => onMoveToNext(candidate.id, candidate.status)}
                    disabled={isLoading}
                  >
                    Move to Final Review
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
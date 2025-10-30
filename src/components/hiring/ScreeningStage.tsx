import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, ArrowRight } from "lucide-react";
import { Candidate } from "@/hooks/useHiringProcess";

interface ScreeningStageProps {
  candidates: Candidate[];
  onMoveToNext: (applicationId: string, currentStatus: string) => void;
  isLoading: boolean;
}

export const ScreeningStage = ({ candidates, onMoveToNext, isLoading }: ScreeningStageProps) => {
  const pendingCandidates = candidates.filter(c => c.status === 'pending');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Screening - Shortlisted Candidates
          <Badge variant="secondary">{pendingCandidates.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {pendingCandidates.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No candidates in screening stage</p>
            <p className="text-sm">New applications will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingCandidates.map(candidate => (
              <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium">{candidate.full_name}</h4>
                  <p className="text-sm text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Applied for: {candidate.job_title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Applied: {new Date(candidate.applied_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">Pending Review</Badge>
                  <Button 
                    size="sm"
                    onClick={() => onMoveToNext(candidate.id, candidate.status)}
                    disabled={isLoading}
                  >
                    Move to First Round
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
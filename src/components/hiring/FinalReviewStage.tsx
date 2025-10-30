import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Send, Crown } from "lucide-react";
import { Candidate } from "@/hooks/useHiringProcess";
import { useToast } from "@/hooks/use-toast";

interface FinalReviewStageProps {
  candidates: Candidate[];
  isLoading: boolean;
}

export const FinalReviewStage = ({ candidates, isLoading }: FinalReviewStageProps) => {
  const { toast } = useToast();
  const hiredCandidates = candidates.filter(c => c.status === 'hired');

  const sendOneToOneInvitation = (candidate: Candidate) => {
    toast({
      title: "Invitation Sent",
      description: `One-to-one meeting invitation sent to ${candidate.full_name}`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Final Review - Send One-to-One Invitation
          <Badge variant="secondary">{hiredCandidates.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {hiredCandidates.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No candidates in final review</p>
            <p className="text-sm">Successful interview candidates will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {hiredCandidates.map(candidate => (
              <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors bg-green-50/50 border-green-200">
                <div className="flex-1">
                  <h4 className="font-medium flex items-center gap-2">
                    {candidate.full_name}
                    <Crown className="h-4 w-4 text-yellow-500" />
                  </h4>
                  <p className="text-sm text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Position: {candidate.job_title}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                      Interview Passed
                    </Badge>
                    <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                      Ready for Final Discussion
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    size="sm"
                    onClick={() => sendOneToOneInvitation(candidate)}
                    disabled={isLoading}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="mr-1 h-3 w-3" />
                    Send One-to-One Invitation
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
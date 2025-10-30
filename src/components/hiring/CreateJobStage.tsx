import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const CreateJobStage = () => {
  const navigate = useNavigate();

  return (
    <Card className="relative">
      {/* Done Button */}
      <Button
        className="absolute top-4 right-4 z-50 bg-green-600 hover:bg-green-700 text-white shadow-lg"
        onClick={() => navigate('/recruiter-dashboard')}
      >
        Done
      </Button>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Create Job Post
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">
          Start your hiring process by creating a new job posting to attract qualified candidates.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={() => navigate("/post-job")}
            className="flex-1"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Job Post
          </Button>
          <Button 
            variant="outline"
            onClick={() => navigate("/manage-jobs")}
            className="flex-1"
          >
            <Briefcase className="mr-2 h-4 w-4" />
            Manage Existing Jobs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
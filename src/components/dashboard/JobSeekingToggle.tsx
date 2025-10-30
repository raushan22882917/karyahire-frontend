
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Briefcase, Target } from "lucide-react";

interface JobSeekingToggleProps {
  isJobSeeking: boolean;
  onToggle: (value: boolean) => void;
}

const JobSeekingToggle = ({ isJobSeeking, onToggle }: JobSeekingToggleProps) => {
  return (
    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-green-800">
          <Target className="h-5 w-5" />
          Job Seeking Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isJobSeeking ? 'bg-green-100' : 'bg-gray-100'}`}>
              <Briefcase className={`h-5 w-5 ${isJobSeeking ? 'text-green-600' : 'text-gray-400'}`} />
            </div>
            <div>
              <Label htmlFor="job-seeking" className="text-base font-medium text-gray-900">
                {isJobSeeking ? 'Currently seeking opportunities' : 'Not actively job seeking'}
              </Label>
              <p className="text-sm text-gray-600 mt-1">
                {isJobSeeking 
                  ? 'You\'ll receive personalized job recommendations' 
                  : 'Turn on to see job recommendations'
                }
              </p>
            </div>
          </div>
          <Switch
            id="job-seeking"
            checked={isJobSeeking}
            onCheckedChange={onToggle}
            className="data-[state=checked]:bg-green-600"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default JobSeekingToggle;

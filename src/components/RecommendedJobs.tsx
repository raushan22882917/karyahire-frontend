
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, DollarSign, ExternalLink } from 'lucide-react';

const RecommendedJobs = () => {
  // Mock data for demonstration
  const jobs = [
    {
      id: 1,
      title: "Frontend Developer",
      company: "Tech Corp",
      location: "Remote",
      salary: "$60k - $80k",
      type: "Full-time",
      skills: ["React", "TypeScript", "CSS"]
    },
    {
      id: 2,
      title: "UI/UX Designer",
      company: "Design Studio",
      location: "New York",
      salary: "$55k - $75k",
      type: "Full-time",
      skills: ["Figma", "Adobe XD", "Prototyping"]
    }
  ];

  return (
    <Card className="bg-gray-900 border-orange-900/50">
      <CardHeader>
        <CardTitle className="text-orange-100 flex items-center gap-2">
          <span className="bg-orange-500/20 p-1.5 rounded-lg">
            <Clock className="h-5 w-5 text-orange-400" />
          </span>
          Recommended Jobs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {jobs.map((job) => (
          <div 
            key={job.id} 
            className="border border-orange-900/30 rounded-lg p-4 hover:shadow-lg transition-all duration-300 hover:border-orange-500/50 bg-gray-800/50 backdrop-blur-sm"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-bold text-lg text-orange-50">{job.title}</h3>
                <p className="text-orange-200/80 font-medium">{job.company}</p>
              </div>
              <Badge className="bg-orange-900/50 text-orange-200 border-orange-700/50 hover:bg-orange-800/60">
                {job.type}
              </Badge>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-orange-100/80 mb-4">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-400" />
                <span>{job.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign className="h-4 w-4 text-orange-400" />
                <span>{job.salary}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {job.skills.map((skill) => (
                <Badge 
                  key={skill} 
                  variant="outline" 
                  className="text-xs bg-orange-900/20 text-orange-200 border-orange-800/50 hover:bg-orange-800/40"
                >
                  {skill}
                </Badge>
              ))}
            </div>
            
            <Button 
              size="sm" 
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium transition-all duration-300 shadow-md hover:shadow-orange-500/20"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Details
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default RecommendedJobs;

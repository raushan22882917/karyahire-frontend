
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Users, Target } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="pt-20 pb-32 px-4 relative overflow-hidden">
      <div className="max-w-6xl mx-auto text-center relative z-10">
        <Badge variant="outline" className="mb-6 border-blue-400/30 text-blue-300 bg-blue-950/30">
          <Sparkles className="h-4 w-4 mr-1" />
          AI-Powered Career Matching
        </Badge>
        
        <h1 className="text-heading-1 font-heading mb-6 leading-tight">
          Launch Your Career with
          <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent block">
            AI Guidance
          </span>
        </h1>
        
        <p className="text-body-lg font-body mb-12 max-w-3xl mx-auto leading-relaxed">
          Connect with opportunities that match your skills, get personalized AI mentorship, 
          and fast-track your career with project-based hiring.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link to="/dashboard">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6 font-body">
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link to="/mentor">
            <Button size="lg" variant="outline" className="border-gray-600 text-white hover:bg-gray-800 text-lg px-8 py-6 font-body">
              Try AI Mentor
            </Button>
          </Link>
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Users className="h-6 w-6 text-blue-400 mr-2" />
              <span className="text-heading-3 font-heading text-white">10K+</span>
            </div>
            <p className="text-body-sm font-body">Students Placed</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="h-6 w-6 text-teal-400 mr-2" />
              <span className="text-heading-3 font-heading text-white">95%</span>
            </div>
            <p className="text-body-sm font-body">Match Accuracy</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Sparkles className="h-6 w-6 text-purple-400 mr-2" />
              <span className="text-heading-3 font-heading text-white">500+</span>
            </div>
            <p className="text-body-sm font-body">Partner Companies</p>
          </div>
        </div>
      </div>

      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl"></div>
      </div>
    </section>
  );
};

export default Hero;

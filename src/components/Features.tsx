
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Target, MessageCircle, Briefcase, TrendingUp, Users, Star } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: <Target className="h-8 w-8" />,
      title: "Skill-Based Matching",
      description: "AI analyzes your skills, projects, and learning history to find perfect job matches.",
      color: "text-blue-400"
    },
    {
      icon: <MessageCircle className="h-8 w-8" />,
      title: "AI Career Mentor",
      description: "Get personalized guidance, resume reviews, and interview prep from our AI mentor.",
      color: "text-teal-400"
    },
    {
      icon: <Briefcase className="h-8 w-8" />,
      title: "Project-Based Hiring",
      description: "Start with short-term projects to build your portfolio and prove your skills.",
      color: "text-purple-400"
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Career Tracker",
      description: "Monitor your progress, skills development, and receive AI-powered career suggestions.",
      color: "text-green-400"
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: "Internship Simulator",
      description: "Experience real-world work simulations to prepare for your ideal role.",
      color: "text-orange-400"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "College Integration",
      description: "Seamless connection between colleges and corporate hiring for better placements.",
      color: "text-pink-400"
    }
  ];

  return (
    <section className="py-32 px-4 bg-gradient-to-br from-background via-secondary/30 to-accent/20 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='hsl(var(--primary))' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-6 py-3 bg-primary/10 border border-primary/20 text-primary font-medium rounded-full mb-8 text-lg font-body">
            <Star className="h-5 w-5 mr-2 text-yellow-500" />
            Platform Features
          </div>
          <h2 className="text-heading-1 font-heading mb-8 leading-tight">
            Why Choose
            <span className="block bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent">
              karyahire?
            </span>
          </h2>
          <p className="text-body-lg font-body text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            Our AI-powered platform revolutionizes how freshers and students connect with career opportunities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((feature, index) => (
            <Card key={index} className="group bg-card/60 backdrop-blur-sm border border-border/50 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-3 rounded-3xl overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="pb-6 relative z-10">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg group-hover:shadow-primary/25">
                    <div className={`${feature.color} group-hover:scale-110 transition-transform duration-300`}>
                      {React.cloneElement(feature.icon, { className: "h-10 w-10" })}
                    </div>
                  </div>
                </div>
                <CardTitle className="text-heading-3 font-heading text-card-foreground group-hover:text-primary transition-colors duration-300 text-center">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10 text-center">
                <CardDescription className="text-body font-body text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors duration-300">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;

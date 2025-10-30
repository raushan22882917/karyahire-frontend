import React, { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Target, TrendingUp, Briefcase, ArrowRight, CheckCircle, Star, Globe, Award, Zap, ChevronRight, Building2, GraduationCap, Rocket, Trophy, Brain, MessageCircle, Shield, Headset, UserCheck, FileText, Search, Clock, Calendar, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FloatingChat from "@/components/FloatingChat";
import { TypewriterEffect } from "@/components/TypewriterEffect";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import {
  IconArrowWaveRightUp,
  IconBoxAlignRightFilled,
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";

const Index = () => {
  const { user, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('Index useEffect triggered:', { loading, user: !!user, userProfile: !!userProfile, role: userProfile?.role });
    // Only auto-redirect recruiters, let candidates stay on home page if they want
    if (!loading && user && userProfile?.role === 'recruiter') {
      console.log('Auto-redirecting recruiter to dashboard');
      navigate('/recruiter-dashboard');
    } else if (!loading && user && userProfile?.role === 'candidate') {
      console.log('Candidate authenticated, staying on home page');
    }
  }, [user, userProfile, loading, navigate]);
  const features = [
    {
      icon: <Target className="h-8 w-8 text-orange-500" />,
      title: "Smart Job Matching in India",
      description: "AI analyzes your skills and preferences to find the best job matches across India with 95% accuracy.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&auto=format&fit=crop&q=80"
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-orange-500" />,
      title: "AI Career Mentor",
      description: "Get personalized guidance, resume reviews, and interview prep from our intelligent mentor.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80"
    },
    {
      icon: <Briefcase className="h-8 w-8 text-orange-500" />,
      title: "Real Projects for India Market",
      description: "Build your portfolio with hands-on projects that showcase your skills to top employers in India.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80"
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-orange-500" />,
      title: "Career Tracking",
      description: "Monitor your progress and receive AI-powered suggestions for skill development.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80"
    },
    {
      icon: <Brain className="h-8 w-8 text-orange-500" />,
      title: "Skill Assessment",
      description: "Comprehensive evaluations to identify strengths and areas for improvement.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&auto=format&fit=crop&q=80"
    },
    {
      icon: <Users className="h-8 w-8 text-orange-500" />,
      title: "India Industry Network",
      description: "Connect with professionals and mentors across India's top companies and industries.",
      color: "text-orange-500",
      bgColor: "bg-gray-900",
      image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&auto=format&fit=crop&q=80"
    }
  ];

  const jobTypes = [
    {
      name: "Best Jobs in India",
      count: "5000+",
      icon: <Briefcase className="h-6 w-6 text-orange-500" />,
      color: "bg-gray-900 text-orange-400 border-orange-500/30",
      gradient: "from-orange-500 to-orange-600",
      route: "/jobs",
      image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&auto=format&fit=crop&q=80"
    },
    {
      name: "Internship Work India",
      count: "2000+",
      icon: <GraduationCap className="h-6 w-6 text-orange-500" />,
      color: "bg-gray-900 text-orange-400 border-orange-500/30",
      gradient: "from-orange-500 to-orange-600",
      route: "/internship",
      image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80"
    },

  ];

  const companies = [
    { name: "Google", logo: "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=100&h=100&fit=crop" },
    { name: "Microsoft", logo: "https://images.unsplash.com/photo-1633409361618-c73427e4e206?w=100&h=100&fit=crop" },
    { name: "Amazon", logo: "https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=100&h=100&fit=crop" },
    { name: "Meta", logo: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=100&h=100&fit=crop" },
    { name: "Apple", logo: "https://images.unsplash.com/photo-1621768216002-5ac171876625?w=100&h=100&fit=crop" },
    { name: "Netflix", logo: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=100&h=100&fit=crop" }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Software Engineer at Google",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      content: "karyahire's AI mentor helped me prepare for technical interviews and land my dream job at Google. The personalized guidance was incredible!",
      rating: 5
    },
    {
      name: "Rahul Kumar",
      role: "Data Scientist at Microsoft",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      content: "The project-based approach made all the difference. I built a strong portfolio that impressed employers and got multiple job offers.",
      rating: 5
    },
    {
      name: "Sneha Patel",
      role: "UX Designer at Meta",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      content: "Amazing platform! The skill matching was so accurate, I found my perfect role within just two weeks of joining.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column */}
            <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-white">
  Find the <span className="text-orange-500">Best Jobs & Internships</span> in India with AI Precision
</h1>

              
              <div className="flex flex-wrap gap-4 pt-4">
                <Link to="/resume-template" className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-4 px-8 rounded-full transition-colors duration-300">
                  Best Resumes
                </Link>
                <Link to="/mentor" className="bg-black border-2 border-orange-500 hover:bg-gray-900 text-white font-medium py-4 px-8 rounded-full transition-colors duration-300">
                  Ai Mentor
                </Link>
              </div>
              
           
            </div>

            {/* Right Column - Hero Image */}
            <div className="relative">
              <div className="relative">
                <img 
                  src="/image.png" 
                  alt="Career Growth and Success" 
                  className="w-full h-auto rounded-2xl shadow-2xl"
                />
                {/* Optional overlay for better text contrast if needed */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
              </div>
            </div>
          </div>

       
        </div>
      </section>

    

      {/* How It Works - Enhanced */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block mb-4 px-4 py-1.5 text-sm font-semibold text-orange-500 bg-orange-500/10 rounded-full">
              Our Process
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-orange-600">
              How It Works
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Follow these simple steps to unlock your career potential with our intuitive platform
            </p>
          </div>
          
          {/* Animated Stepper */}
          <div className="relative max-w-5xl mx-auto mb-20">
            {/* Animated connecting line */}
            <div className="absolute left-1/2 top-0 h-full w-1 bg-gradient-to-b from-orange-500 to-orange-600 -translate-x-1/2">
              <div className="absolute top-0 left-0 w-full h-0 bg-orange-500 animate-connector-line"></div>
            </div>
            
            {/* Steps with staggered animations */}
            <div className="space-y-20">
              {/* Step 1 */}
              <div className="relative flex flex-col md:flex-row items-center gap-8 group">
                <div className="flex-shrink-0 w-20 h-20 rounded-full bg-black border-4 border-orange-500 flex items-center justify-center z-10 shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center animate-pulse-slow">
                    <FileText className="h-8 w-8 text-orange-500" />
                  </div>
                </div>
                <div className="bg-gray-900 p-8 rounded-xl shadow-md w-full border border-orange-500/20 transform transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 text-sm font-semibold text-white bg-orange-500 rounded-full">Step 1</span>
                    <span className="text-orange-300 font-medium">Getting Started</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 flex items-center">
                    Create Your Profile
                    <span className="ml-2 text-orange-500">
                      <svg className="w-5 h-5 animate-bounce-x" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Sign up in less than 2 minutes and complete your profile to help us understand your unique skills, experience, and career aspirations.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">Easy Setup</span>
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">2 Min Signup</span>
                  </div>
                </div>
              </div>
              
              {/* Step 2 */}
              <div className="relative flex flex-col md:flex-row-reverse items-center gap-8 group">
                <div className="flex-shrink-0 w-20 h-20 rounded-full bg-black border-4 border-orange-500 flex items-center justify-center z-10 shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center animate-pulse-slow">
                    <Search className="h-8 w-8 text-orange-500" />
                  </div>
                </div>
                <div className="bg-gray-900 p-8 rounded-xl shadow-md w-full md:text-right border border-orange-500/20 transform transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <div className="flex items-center justify-end gap-3 mb-4">
                    <span className="px-3 py-1 text-sm font-semibold text-white bg-orange-500 rounded-full">Step 2</span>
                    <span className="text-orange-300 font-medium">Smart Matching</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 flex items-center justify-end">
                    <span className="mr-2 text-orange-500">
                      <svg className="w-5 h-5 animate-bounce-x" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                      </svg>
                    </span>
                    Find Your Perfect Match
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Our advanced AI analyzes your profile and matches you with the best opportunities tailored to your skills, experience, and career goals.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">AI-Powered</span>
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">Personalized</span>
                  </div>
                </div>
              </div>
              
              {/* Step 3 */}
              <div className="relative flex flex-col md:flex-row items-center gap-8 group">
                <div className="flex-shrink-0 w-20 h-20 rounded-full bg-black border-4 border-orange-500 flex items-center justify-center z-10 shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center animate-pulse-slow">
                    <Rocket className="h-8 w-8 text-orange-500" />
                  </div>
                </div>
                <div className="bg-gray-900 p-8 rounded-xl shadow-md w-full border border-orange-500/20 transform transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 text-sm font-semibold text-white bg-orange-500 rounded-full">Step 3</span>
                    <span className="text-orange-300 font-medium">Take Off</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 flex items-center">
                    Launch Your Career
                    <span className="ml-2 text-orange-500 animate-pulse">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Start applying to jobs, connect with industry mentors, and access exclusive courses to accelerate your career growth and achieve your professional dreams.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">Career Growth</span>
                    <span className="px-3 py-1 text-xs font-medium bg-gray-800 text-orange-300 rounded-full">24/7 Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Enhanced CTA */}
          {/* <div className="text-center bg-gray-900 p-10 rounded-2xl shadow-lg max-w-4xl mx-auto transform transition-all duration-300 hover:shadow-xl border border-orange-500/20">
            <div className="inline-block mb-6 p-2 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg">
              <div className="flex items-center justify-center w-12 h-12 bg-black rounded-lg">
                <Rocket className="h-6 w-6 text-orange-500" />
              </div>
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-orange-600">
              Ready to transform your career?
            </h3>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join <span className="font-bold text-orange-500">10,000+ professionals</span> who have accelerated their careers with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/get-started" 
                className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-[3px] transition-colors duration-300 text-[17px] h-[41px] flex items-center justify-center"
                style={{
                  padding: '0 15px',
                  marginTop: '10px'
                }}
              >
                Get Started Now
              </Link>
              <Link 
                to="/learn-more" 
                className="bg-transparent border border-orange-500 hover:bg-orange-500/10 text-orange-500 font-medium py-3 px-8 rounded-[3px] transition-colors duration-300 text-[17px] h-[41px] flex items-center justify-center"
                style={{
                  padding: '0 15px',
                  marginTop: '10px'
                }}
              >
                Learn More
              </Link>
            </div>
          </div> */}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-orange-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/5 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-black/50 backdrop-blur-sm border border-orange-500/30 text-orange-400 font-medium rounded-full text-sm mb-6 shadow-sm">
              <Star className="h-4 w-4 fill-orange-500 text-orange-500" />
              Why Choose Us?
            </span>
            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              <span className="block">Revolutionizing</span>
              <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">Career Growth</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Experience the future of career development with our comprehensive AI-powered platform designed for modern professionals.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-orange-500/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden hover:border-orange-500/40"
              >
                <div className="relative h-48 mb-6 rounded-xl overflow-hidden border border-orange-500/10">
                  <img 
                    src={feature.image} 
                    alt={feature.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className={`absolute top-4 right-4 p-3 rounded-full ${feature.bgColor} shadow-md`}>
                    <div className={feature.color}>
                      {feature.icon}
                    </div>
                  </div>
                </div>
                <h3 className={`text-xl font-bold mb-3 ${feature.color}`}>{feature.title}</h3>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="flex items-center text-sm font-medium text-blue-600 group-hover:text-blue-700 transition-colors">
                  Learn more
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          {/* <div className="mt-20 text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Ready to transform your career?</h3>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of professionals who have accelerated their careers with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/get-started" 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3 px-8 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 inline-flex items-center justify-center"
              >
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link 
                to="/contact" 
                className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-medium py-3 px-8 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md inline-flex items-center justify-center"
              >
                Contact Sales
                <Calendar className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div> */}
        </div>
      </section>

      {/* Testimonials Section */}
      {/* <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Success Stories</h2>
            <p className="mt-4 text-xl text-gray-300">
              Hear from professionals who transformed their careers with us
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-800 p-8 rounded-2xl shadow-sm border border-orange-500/20 hover:shadow-md transition-shadow duration-300 hover:border-orange-500/40">
                <div className="flex items-center gap-4 mb-6">
                  <img 
                    src={testimonial.image} 
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-orange-500/50 shadow-sm"
                  />
                  <div>
                    <h4 className="font-semibold text-white">{testimonial.name}</h4>
                    <p className="text-sm text-gray-300">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-300 italic mb-4">"{testimonial.content}"</p>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${i < testimonial.rating ? 'text-orange-500 fill-current' : 'text-gray-600'}`} 
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Job Categories Section */}
      <section className="py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500/10 border border-orange-500/20 text-orange-400 font-medium rounded-full text-sm mb-8">
              <Briefcase className="h-4 w-4" />
              Explore Opportunities
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-8 leading-tight">
              Best Jobs & Internships
              <span className="block bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">in India</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Discover thousands of the best job opportunities and internship work across India's thriving job market, tailored to your skills and career aspirations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {jobTypes.map((jobType, index) => (
              <Link key={index} to={jobType.route} className="group">
                <div className="h-full bg-gray-900 border border-orange-500/20 rounded-2xl p-1 overflow-hidden hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 hover:-translate-y-2 relative">
                  {/* Animated border effect on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 via-orange-500/0 to-orange-500/0 group-hover:from-orange-500/10 group-hover:via-orange-500/5 group-hover:to-orange-500/0 transition-all duration-700"></div>
                  
                  <div className="h-full bg-gray-900 rounded-xl p-6 relative z-10 flex flex-col items-center">
                    {/* Icon Container with Glow Effect */}
                    <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 mx-auto transition-all duration-500 group-hover:scale-110 ${jobType.color} relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      {React.cloneElement(jobType.icon, { className: "h-10 w-10 relative z-10" })}
                    </div>
                    
                    {/* Job Type Title */}
                    <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors duration-300">
                      {jobType.name}
                    </h3>
                    
                    {/* Job Count */}
                    <div className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent mb-4">
                      {jobType.count}
                    </div>
                    
                    {/* Explore Button */}
                    <div className="mt-auto w-full">
                      <div className="h-px bg-gradient-to-r from-transparent via-orange-500/30 to-transparent my-4"></div>
                      <div className="flex items-center justify-center text-gray-400 group-hover:text-orange-400 transition-colors duration-300">
                        <span className="mr-2 font-medium">Explore Opportunities</span>
                        <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recruiter Dashboard Showcase */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center p-3 bg-orange-500/10 rounded-full mb-6">
              <Target className="h-8 w-8 text-orange-500" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              Powerful Recruiter Dashboard
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Streamline your hiring process with our comprehensive dashboard designed for modern recruiters
            </p>
          </div>

          {/* Dashboard Features Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-500/10 rounded-lg">
                  <Users className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Candidate Management</h3>
                  <p className="text-gray-300">Manage all candidates in one place with advanced filtering, sorting, and AI-powered matching scores.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-500/10 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Analytics & Insights</h3>
                  <p className="text-gray-300">Track hiring metrics, source performance, and get AI-powered recommendations to optimize your recruitment strategy.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-500/10 rounded-lg">
                  <Briefcase className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Job Management</h3>
                  <p className="text-gray-300">Post, edit, and manage all your job listings with real-time application tracking and automated workflows.</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gray-900 rounded-2xl shadow-2xl p-8 border border-orange-500/20">
                <img 
                  src="/recuritor-dashboard/welcome.png" 
                  alt="Recruiter Dashboard Overview" 
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Active Positions</span>
                    <span className="text-2xl font-bold text-orange-500">24</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Applications Today</span>
                    <span className="text-2xl font-bold text-orange-400">89</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Interviews Scheduled</span>
                    <span className="text-2xl font-bold text-orange-500">12</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard Screenshots Section */}
          <div className="space-y-20">
            {/* Candidate Pipeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="lg:order-2">
                <h3 className="text-3xl font-bold text-white mb-6">Visual Candidate Pipeline</h3>
                <p className="text-lg text-gray-300 mb-6">
                  Track candidates through every stage of your hiring process with our intuitive Kanban-style pipeline view.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Drag-and-drop candidate management</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Automated stage transitions</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Real-time collaboration tools</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Custom pipeline stages</span>
                  </li>
                </ul>
              </div>
              <div className="lg:order-1">
                <div className="relative">
                  <div className="bg-gray-900 rounded-2xl shadow-2xl p-6 border border-orange-500/20">
                    <img 
                      src="/recuritor-dashboard/welcome.png" 
                      alt="Candidate Pipeline Dashboard" 
                      className="w-full h-80 object-cover rounded-lg"
                    />
                    <div className="absolute top-10 left-10 bg-gray-900/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-orange-500/20">
                      <div className="text-sm font-medium text-white">Pipeline View</div>
                      <div className="text-xs text-orange-400">Drag & Drop Interface</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI-Powered Matching */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-3xl font-bold text-orange-500 mb-6">AI-Powered Candidate Matching</h3>
                <p className="text-lg text-gray-300 mb-6">
                  Our advanced AI analyzes resumes, skills, and job requirements to provide intelligent candidate recommendations with match scores.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <Brain className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">95% matching accuracy</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Brain className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Skills-based filtering</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Brain className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Cultural fit analysis</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Brain className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Automated resume screening</span>
                  </li>
                </ul>
              </div>
              <div>
                <div className="relative">
                  <div className="bg-orange-600 rounded-2xl shadow-2xl p-6 border border-orange-500/20">
                    <img 
                      src="/recuritor-dashboard/welcome.png" 
                      alt="AI Matching Dashboard" 
                      className="w-full h-80 object-cover rounded-lg"
                    />
                    <div className="absolute top-10 right-10 bg-orange-600 text-white rounded-lg p-3 shadow-lg">
                      <div className="text-sm font-medium">Match Score</div>
                      <div className="text-2xl font-bold">94%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Analytics Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="lg:order-2">
                <h3 className="text-3xl font-bold text-white mb-6">Advanced Analytics & Reporting</h3>
                <p className="text-lg text-gray-300 mb-6">
                  Make data-driven hiring decisions with comprehensive analytics, performance metrics, and predictive insights.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Real-time hiring metrics</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Source performance tracking</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Time-to-hire analytics</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    <span className="text-gray-300">Predictive hiring trends</span>
                  </li>
                </ul>
              </div>
              <div className="lg:order-1">
                <div className="relative">
                  <div className="bg-gray-900 rounded-2xl shadow-2xl p-6 border border-orange-500/20">
                    <img 
                      src="/recuritor-dashboard/welcome.png" 
                      alt="Analytics Dashboard" 
                      className="w-full h-80 object-cover rounded-lg"
                    />
                    <div className="absolute bottom-10 left-10 bg-gray-900/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-orange-500/20">
                      <div className="text-sm font-medium text-white">Analytics Hub</div>
                      <div className="text-xs text-orange-400">Real-time Insights</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center mt-20">
            <h3 className="text-3xl font-bold text-white mb-6">Ready to Transform Your Recruiting?</h3>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              Join thousands of recruiters who have streamlined their hiring process with karyahire.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/auth" 
                className="bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-300"
              >
                Start Free Trial
              </Link>
              <Link 
                to="/contact" 
                className="bg-transparent text-white border-2 border-orange-500 hover:bg-orange-500/10 font-medium py-3 px-8 rounded-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview Section */}
      <section className="py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center p-3 bg-orange-500/10 rounded-full mb-6">
              <HelpCircle className="h-8 w-8 text-orange-500" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Get answers to common questions about karyahire
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <Card className="border border-orange-500/20 hover:border-orange-500/40 bg-gray-800/50 hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3">How does AI matching work?</h3>
                <p className="text-gray-300 text-sm">Our AI analyzes skills, experience, and job requirements to provide 95% accurate candidate matches.</p>
              </CardContent>
            </Card>
            
            <Card className="border border-orange-500/20 hover:border-orange-500/40 bg-gray-800/50 hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Is there a free trial?</h3>
                <p className="text-gray-300 text-sm">Yes! We offer a 14-day free trial with full access to all recruiter dashboard features.</p>
              </CardContent>
            </Card>
            
            <Card className="border border-orange-500/20 hover:border-orange-500/40 bg-gray-800/50 hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Can I integrate with my ATS?</h3>
                <p className="text-gray-300 text-sm">We support integrations with popular ATS platforms like Workday, Greenhouse, and BambooHR.</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Link 
              to="/faq" 
              className="inline-flex items-center gap-2 text-orange-500 hover:text-orange-400 font-medium transition-colors"
            >
              View All FAQs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingChat />
    </div>
  );
};

export default Index;

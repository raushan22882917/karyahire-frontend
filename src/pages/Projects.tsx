import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Clock, DollarSign, User, Mail, Phone, ExternalLink, Star, Code, Palette, Video, BookOpen, ShoppingCart, Calendar, Download, Eye, Users } from 'lucide-react';
import { useProjectsCatalog, ProjectCatalog } from '@/hooks/useProjectsCatalog';
import { ProjectBookingForm } from '@/components/ProjectBookingForm';
import Navigation from '@/components/Navigation';

const Projects = () => {
  const { data: projects, isLoading, error } = useProjectsCatalog();
  const [selectedProject, setSelectedProject] = useState<ProjectCatalog | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-600">Error loading projects. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      {/* Header */}
      <div className="bg-background shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Premium Project Marketplace</h1>
            <p className="text-xl max-w-3xl mx-auto">
              Get complete project source code, architecture details, tutorials, and optional mentorship to accelerate your development journey.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Featured Projects */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Premium Project Collection</h2>
            <p className="max-w-2xl mx-auto">
              Complete project packages with source code, documentation, video tutorials, and optional expert mentorship.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden relative">
                  <img 
                    src={project.image_url || '/placeholder.svg'} 
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-blue-600 text-white">{project.category}</Badge>
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge variant="outline" className="bg-white">{project.difficulty_level}</Badge>
                  </div>
                </div>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1">
                      {project.rating && [...Array(Math.floor(project.rating))].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                      <span className="text-sm text-gray-600 ml-1">({project.reviews_count})</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">{project.status}</Badge>
                  </div>
                  <CardTitle className="text-xl">{project.title}</CardTitle>
                  <CardDescription className="text-sm">{project.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>Duration: {project.duration}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {project.skills_required?.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {project.skills_required && project.skills_required.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{project.skills_required.length - 3} more
                        </Badge>
                      )}
                    </div>
                    
                    <div className="border-t pt-3">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-sm text-gray-600">Project Only</p>
                          <p className="text-2xl font-bold text-gray-900">${(project.price_without_mentor / 100).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">With Mentor</p>
                          <p className="text-2xl font-bold text-blue-600">${(project.price_with_mentor / 100).toFixed(2)}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button className="w-full" onClick={() => setSelectedProject(project)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="text-2xl">{project.title}</DialogTitle>
                              <DialogDescription className="text-base">
                                {project.full_description}
                              </DialogDescription>
                            </DialogHeader>
                            
                            <Tabs defaultValue="overview" className="w-full">
                              <TabsList className="grid w-full grid-cols-6">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="architecture">Architecture</TabsTrigger>
                                <TabsTrigger value="features">Features</TabsTrigger>
                                <TabsTrigger value="code">Source Code</TabsTrigger>
                                <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
                                <TabsTrigger value="mentor">Mentor</TabsTrigger>
                              </TabsList>
                              
                              <TabsContent value="overview" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-semibold mb-2">Project Details</h4>
                                    <div className="space-y-2 text-sm">
                                      <p><strong>Category:</strong> {project.category}</p>
                                      <p><strong>Difficulty:</strong> {project.difficulty_level}</p>
                                      <p><strong>Duration:</strong> {project.duration}</p>
                                      <p><strong>Rating:</strong> {project.rating}/5 ({project.reviews_count} reviews)</p>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold mb-2">Technologies</h4>
                                    <div className="flex flex-wrap gap-1">
                                      {project.skills_required?.map((skill, index) => (
                                        <Badge key={index} variant="secondary" className="text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="architecture" className="space-y-4">
                                <h4 className="font-semibold">System Architecture</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {project.architecture && Object.entries(project.architecture).map(([key, value]) => (
                                    <div key={key} className="p-3 bg-gray-50 rounded-lg">
                                      <h5 className="font-medium capitalize mb-1">{key}</h5>
                                      <p className="text-sm text-gray-600">{value as string}</p>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="features" className="space-y-4">
                                <h4 className="font-semibold">Key Features</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {project.features?.map((feature, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                      <span className="text-sm">{feature}</span>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="code" className="space-y-4">
                                <h4 className="font-semibold">Source Code Package</h4>
                                <div className="space-y-3">
                                  {project.source_code_details && Object.entries(project.source_code_details).map(([key, value]) => (
                                    <div key={key} className="flex items-start gap-3 p-3 border rounded-lg">
                                      <Code className="h-5 w-5 text-blue-500 mt-0.5" />
                                      <div>
                                        <h5 className="font-medium capitalize">{key}</h5>
                                        <p className="text-sm text-gray-600">{value as string}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="tutorials" className="space-y-4">
                                <h4 className="font-semibold">Video Tutorial Series</h4>
                                <div className="space-y-2">
                                  {project.tutorials?.map((tutorial, index) => (
                                    <div key={index} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                                      <Video className="h-4 w-4 text-red-500" />
                                      <span className="text-sm">{index + 1}. {tutorial}</span>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="mentor" className="space-y-4">
                                {project.mentor_details && (
                                  <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                                    <img 
                                      src={project.mentor_details.image || '/placeholder.svg'} 
                                      alt={project.mentor_details.name}
                                      className="w-16 h-16 rounded-full object-cover"
                                    />
                                    <div>
                                      <h4 className="font-semibold">{project.mentor_details.name}</h4>
                                      <p className="text-sm text-gray-600">{project.mentor_details.expertise}</p>
                                      <p className="text-sm text-gray-600">{project.mentor_details.experience}</p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                        <span className="text-sm">{project.mentor_details.rating} ({project.mentor_details.sessions} sessions)</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <div className="space-y-2">
                                  <h5 className="font-medium">What's Included with Mentorship:</h5>
                                  <ul className="text-sm space-y-1 ml-4">
                                    <li>• 1-on-1 video sessions (4 hours total)</li>
                                    <li>• Code review and feedback</li>
                                    <li>• Architecture guidance</li>
                                    <li>• Deployment assistance</li>
                                    <li>• 30 days of email support</li>
                                  </ul>
                                </div>
                              </TabsContent>
                            </Tabs>
                            
                            <div className="flex gap-3 pt-4 border-t">
                              <ProjectBookingForm project={project}>
                                <Button variant="outline" className="flex-1">
                                  <ShoppingCart className="h-4 w-4 mr-2" />
                                  Project Only - ${(project.price_without_mentor / 100).toFixed(2)}
                                </Button>
                              </ProjectBookingForm>
                              <ProjectBookingForm project={project}>
                                <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                                  <Users className="h-4 w-4 mr-2" />
                                  With Mentor - ${(project.price_with_mentor / 100).toFixed(2)}
                                </Button>
                              </ProjectBookingForm>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <div className="flex gap-2">
                          <ProjectBookingForm project={project}>
                            <Button variant="outline" size="sm" className="flex-1">
                              <ShoppingCart className="h-4 w-4 mr-1" />
                              ${(project.price_without_mentor / 100).toFixed(2)}
                            </Button>
                          </ProjectBookingForm>
                          <ProjectBookingForm project={project}>
                            <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                              <Users className="h-4 w-4 mr-1" />
                              ${(project.price_with_mentor / 100).toFixed(2)}
                            </Button>
                          </ProjectBookingForm>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* What You Get Section */}
        <section className="mt-16">
          <div className="bg-white rounded-lg p-8 shadow-sm">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">What's Included in Every Project</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Each project comes with everything you need to understand, build, and deploy successfully.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Complete Source Code</h3>
                <p className="text-gray-600 text-sm">
                  Full frontend and backend code with proper structure and best practices.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Documentation</h3>
                <p className="text-gray-600 text-sm">
                  Comprehensive setup guides, API documentation, and deployment instructions.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Video className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Video Tutorials</h3>
                <p className="text-gray-600 text-sm">
                  Step-by-step video series covering every aspect of the project.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Optional Mentorship</h3>
                <p className="text-gray-600 text-sm">
                  1-on-1 guidance from experts who built these projects.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Support Section */}
        <section className="mt-16 bg-white rounded-lg p-8 shadow-sm">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Need Help? We're Here for You</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Whether you choose a project with or without mentorship, our support team is ready to assist you.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Email Support</h3>
              <p className="text-gray-600 mb-4">Get technical help via email</p>
              <a href="mailto:support@karyahire.com" className="text-blue-600 hover:text-blue-800">
                support@karyahire.com
              </a>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Phone Support</h3>
              <p className="text-gray-600 mb-4">Speak with our team directly</p>
              <a href="tel:+1-555-123-4567" className="text-green-600 hover:text-green-800">
                +1 (555) 123-4567
              </a>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Book Consultation</h3>
              <p className="text-gray-600 mb-4">Schedule a project discussion</p>
              <Button variant="outline" className="text-purple-600 hover:text-purple-800">
                Schedule Call
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">karyahire</h3>
              <p className="text-gray-400 text-sm">
                Premium project marketplace for developers to accelerate their learning journey.
              </p>
            </div>
            
            <div>
              <h4 className="text-md font-semibold mb-4">Projects</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Web Development</a></li>
                <li><a href="#" className="hover:text-white">Mobile Apps</a></li>
                <li><a href="#" className="hover:text-white">AI & ML</a></li>
                <li><a href="#" className="hover:text-white">DevOps</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-md font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Community</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-md font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 karyahire. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Projects;

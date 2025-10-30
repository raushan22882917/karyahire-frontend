
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Code, CheckCircle, Upload, Eye, Star } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

const resumeTemplates = [
  {
    id: 1,
    name: "Modern Professional",
    type: "Resume",
    category: "Professional",
    preview: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 95,
    rating: 4.8,
    downloads: 1234,
    description: "Clean, modern design perfect for tech and business professionals",
    features: ["ATS Optimized", "Clean Layout", "Easy to Edit", "Multiple Formats"]
  },
  {
    id: 2,
    name: "Executive CV",
    type: "CV",
    category: "Executive",
    preview: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 92,
    rating: 4.9,
    downloads: 856,
    description: "Sophisticated template for senior executives and C-level positions",
    features: ["Executive Format", "Professional", "Two-Page Layout", "Leadership Focus"]
  },
  {
    id: 3,
    name: "Creative Designer",
    type: "Resume",
    category: "Creative",
    preview: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 88,
    rating: 4.7,
    downloads: 2156,
    description: "Eye-catching design for creative professionals and designers",
    features: ["Creative Layout", "Visual Appeal", "Portfolio Section", "Color Customizable"]
  },
  {
    id: 4,
    name: "Minimalist",
    type: "Resume",
    category: "Minimalist",
    preview: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 94,
    rating: 4.6,
    downloads: 987,
    description: "Simple, clean design that focuses on content over decoration",
    features: ["Minimalist Design", "High ATS Score", "Easy to Read", "Timeless Style"]
  },
  {
    id: 5,
    name: "Tech Professional",
    type: "Resume",
    category: "Technology",
    preview: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 96,
    rating: 4.9,
    downloads: 1876,
    description: "Optimized for software engineers, developers, and tech professionals",
    features: ["Tech-Focused", "Skills Highlight", "Project Showcase", "GitHub Integration"]
  },
  {
    id: 6,
    name: "Academic CV",
    type: "CV",
    category: "Academic",
    preview: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=500&fit=crop&crop=top",
    downloadUrl: "#",
    codeUrl: "#",
    atsScore: 90,
    rating: 4.5,
    downloads: 543,
    description: "Comprehensive template for researchers, professors, and academic professionals",
    features: ["Research Focus", "Publication List", "Academic Format", "Detailed Sections"]
  }
];

const categories = ["All", "Professional", "Creative", "Executive", "Technology", "Academic", "Minimalist"];

const ResumeTemplate = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const filteredTemplates = selectedCategory === "All" 
    ? resumeTemplates 
    : resumeTemplates.filter(template => template.category === selectedCategory);

  const handleUploadResume = async (file: File) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to upload your resume.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const fileName = `${user.id}/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from('resume-templates')
        .upload(fileName, file);

      if (error) throw error;

      toast({
        title: "Resume uploaded successfully",
        description: "Your resume has been saved to your personal collection.",
      });

    } catch (error) {
      console.error('Error uploading resume:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleUploadResume(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      <Navigation />
      
      <main className="flex-1 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
              Resume & CV Templates
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Choose from our handpicked, ATS-friendly resume and CV templates. Download instantly, 
              view the code, and get hired faster with professional designs.
            </p>
            
            {/* Upload Section */}
           
          </div>

          {/* Category Filter */}
          <div className="flex justify-center mb-8">
            <div className="flex flex-wrap gap-2 bg-gray-800 rounded-full p-2 shadow-lg">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTemplates.map((template) => (
              <Card
                key={template.id}
                className="group hover:shadow-2xl transition-all duration-300 border border-gray-700 bg-gray-800/90 backdrop-blur-sm rounded-2xl overflow-hidden hover:border-orange-500/50"
              >
                {/* Preview Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={template.preview}
                    alt={template.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gray-700 text-gray-100 border-0">
                      {template.type}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <Badge className="bg-orange-500 text-white border-0">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      {template.atsScore}% ATS
                    </Badge>
                  </div>
                </div>

                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl text-white group-hover:text-orange-400 transition-colors">
                      {template.name}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {template.rating}
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">{template.description}</p>
                </CardHeader>

                <CardContent className="pt-0">
                  {/* Features */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {template.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-gray-700 text-gray-200 hover:bg-gray-600">
                        {feature}
                      </Badge>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex justify-between items-center text-sm text-gray-400 mb-4">
                    <span>{template.downloads.toLocaleString()} downloads</span>
                    <div className="flex items-center gap-2">
                      <Progress value={template.atsScore} className="w-16 h-2" />
                      <span className="font-medium">{template.atsScore}%</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 border-orange-500 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300">
                      <Eye className="h-4 w-4 mr-1" />
                      Preview
                    </Button>
                    <Button size="sm" className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ResumeTemplate;

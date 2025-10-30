
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentUserProfile, useUpdateProfile, useUploadCompanyLogo } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { Building2, Globe, MapPin, Upload, Users, Award, FileText, Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const CompanyProfile = () => {
  const { user } = useAuth();
  const { data: profileData, isLoading: profileLoading } = useCurrentUserProfile();
  const updateProfile = useUpdateProfile();
  const uploadLogo = useUploadCompanyLogo();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    company_name: '',
    company_website: '',
    description: '',
    industry: '',
    location: '',
    company_size: '',
    founded_year: '',
    company_type: '',
    headquarters: '',
    company_culture: '',
    benefits_offered: '',
    mission_statement: '',
    social_links: {
      linkedin: '',
      twitter: '',
      facebook: '',
      instagram: ''
    }
  });

  // Update form data when profile loads
  useEffect(() => {
    if (profileData) {
      const profileDataObj = profileData.profile_data as any;
      setFormData({
        company_name: profileData.company_name || '',
        company_website: profileData.company_website || '',
        description: profileDataObj?.description || '',
        industry: profileDataObj?.industry || '',
        location: profileDataObj?.location || '',
        company_size: profileDataObj?.company_size || '',
        founded_year: profileDataObj?.founded_year || '',
        company_type: profileDataObj?.company_type || '',
        headquarters: profileDataObj?.headquarters || '',
        company_culture: profileDataObj?.company_culture || '',
        benefits_offered: profileDataObj?.benefits_offered || '',
        mission_statement: profileDataObj?.mission_statement || '',
        social_links: profileDataObj?.social_links || {
          linkedin: '',
          twitter: '',
          facebook: '',
          instagram: ''
        }
      });
    }
  }, [profileData]);

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        toast({
          title: "Error",
          description: "Please select an image to upload.",
          variant: "destructive",
        });
        return;
      }

      const file = event.target.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Error",
          description: "Please select a valid image file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Image size should be less than 5MB.",
          variant: "destructive",
        });
        return;
      }

      await uploadLogo.mutateAsync(file);

      toast({
        title: "Success",
        description: "Company logo updated successfully!",
      });
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload logo. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    // Basic validation
    if (!formData.company_name.trim()) {
      toast({
        title: "Error",
        description: "Company name is required.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.industry.trim()) {
      toast({
        title: "Error",
        description: "Industry is required.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await updateProfile.mutateAsync({
        company_name: formData.company_name,
        company_website: formData.company_website,
        profile_data: {
          description: formData.description,
          industry: formData.industry,
          location: formData.location,
          company_size: formData.company_size,
          founded_year: formData.founded_year,
          company_type: formData.company_type,
          headquarters: formData.headquarters,
          company_culture: formData.company_culture,
          benefits_offered: formData.benefits_offered,
          mission_statement: formData.mission_statement,
          social_links: formData.social_links
        }
      });

      toast({
        title: "Success",
        description: "Company profile updated successfully!",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update company profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-gray-50">
          <RecruiterSidebar />
          <SidebarInset className="flex-1">
            <div className="p-6">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="h-64 bg-gray-200 rounded"></div>
                  <div className="lg:col-span-2 h-64 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <RecruiterSidebar />
        
        <SidebarInset className="flex-1">
          <div className="p-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Company Profile</h1>
              <p className="text-gray-600">Manage your company information and branding</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Company Logo */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      Company Logo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-col items-center justify-center p-6">
                      <div className="relative mb-4">
                        <Avatar className="h-24 w-24 border-2 border-gray-200">
                          <AvatarImage 
                            src={profileData?.company_logo || undefined} 
                            alt="Company Logo" 
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <Building2 className="h-12 w-12" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-2 -right-2">
                          <Label 
                            htmlFor="logo" 
                            className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full cursor-pointer hover:bg-blue-700 transition-colors"
                          >
                            <Camera className="h-4 w-4" />
                          </Label>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-500 text-center mb-4">
                        Upload your company logo<br />
                        <span className="text-xs">Max 5MB, JPG/PNG</span>
                      </p>
                      
                      <Input
                        id="logo"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadLogo.isPending}
                        className="hidden"
                      />
                      
                      <Button 
                        variant="outline" 
                        size="sm" 
                        type="button" 
                        disabled={uploadLogo.isPending}
                        onClick={() => document.getElementById('logo')?.click()}
                      >
                        {uploadLogo.isPending ? 'Uploading...' : 'Change Logo'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Basic Information */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Basic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="company_name">Company Name *</Label>
                          <Input
                            id="company_name"
                            value={formData.company_name}
                            onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                            placeholder="Enter company name"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="industry">Industry *</Label>
                          <Input
                            id="industry"
                            value={formData.industry}
                            onChange={(e) => setFormData({...formData, industry: e.target.value})}
                            placeholder="e.g., Technology, Healthcare"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="company_size">
                            <Users className="inline h-4 w-4 mr-1" />
                            Company Size
                          </Label>
                          <Input
                            id="company_size"
                            value={formData.company_size}
                            onChange={(e) => setFormData({...formData, company_size: e.target.value})}
                            placeholder="e.g., 50-100 employees"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="founded_year">Founded Year</Label>
                          <Input
                            id="founded_year"
                            value={formData.founded_year}
                            onChange={(e) => setFormData({...formData, founded_year: e.target.value})}
                            placeholder="e.g., 2020"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="website">
                          <Globe className="inline h-4 w-4 mr-1" />
                          Company Website
                        </Label>
                        <Input
                          id="website"
                          type="url"
                          value={formData.company_website}
                          onChange={(e) => setFormData({...formData, company_website: e.target.value})}
                          placeholder="https://www.company.com"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="location">
                            <MapPin className="inline h-4 w-4 mr-1" />
                            Primary Location
                          </Label>
                          <Input
                            id="location"
                            value={formData.location}
                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                            placeholder="City, Country"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="headquarters">Headquarters</Label>
                          <Input
                            id="headquarters"
                            value={formData.headquarters}
                            onChange={(e) => setFormData({...formData, headquarters: e.target.value})}
                            placeholder="Main office location"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="company_type">Company Type</Label>
                        <Input
                          id="company_type"
                          value={formData.company_type}
                          onChange={(e) => setFormData({...formData, company_type: e.target.value})}
                          placeholder="e.g., Startup, Enterprise, Non-profit"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Company Description */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Company Description
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="description">About Us *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Tell candidates about your company, what you do, and what makes you unique..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mission_statement">Mission Statement</Label>
                    <Textarea
                      id="mission_statement"
                      value={formData.mission_statement}
                      onChange={(e) => setFormData({...formData, mission_statement: e.target.value})}
                      placeholder="Your company's mission and vision..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company_culture">Company Culture</Label>
                    <Textarea
                      id="company_culture"
                      value={formData.company_culture}
                      onChange={(e) => setFormData({...formData, company_culture: e.target.value})}
                      placeholder="Describe your work environment, values, and culture..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="benefits_offered">
                      <Award className="inline h-4 w-4 mr-1" />
                      Benefits & Perks
                    </Label>
                    <Textarea
                      id="benefits_offered"
                      value={formData.benefits_offered}
                      onChange={(e) => setFormData({...formData, benefits_offered: e.target.value})}
                      placeholder="Health insurance, remote work, flexible hours, professional development..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Social Links */}
              <Card>
                <CardHeader>
                  <CardTitle>Social Media & Online Presence</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="linkedin">LinkedIn Company Page</Label>
                      <Input
                        id="linkedin"
                        value={formData.social_links.linkedin}
                        onChange={(e) => setFormData({
                          ...formData, 
                          social_links: {...formData.social_links, linkedin: e.target.value}
                        })}
                        placeholder="https://linkedin.com/company/..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="twitter">Twitter/X</Label>
                      <Input
                        id="twitter"
                        value={formData.social_links.twitter}
                        onChange={(e) => setFormData({
                          ...formData, 
                          social_links: {...formData.social_links, twitter: e.target.value}
                        })}
                        placeholder="https://twitter.com/..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="facebook">Facebook</Label>
                      <Input
                        id="facebook"
                        value={formData.social_links.facebook}
                        onChange={(e) => setFormData({
                          ...formData, 
                          social_links: {...formData.social_links, facebook: e.target.value}
                        })}
                        placeholder="https://facebook.com/..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instagram">Instagram</Label>
                      <Input
                        id="instagram"
                        value={formData.social_links.instagram}
                        onChange={(e) => setFormData({
                          ...formData, 
                          social_links: {...formData.social_links, instagram: e.target.value}
                        })}
                        placeholder="https://instagram.com/..."
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={loading || updateProfile.isPending} 
                  className="px-8"
                >
                  {loading || updateProfile.isPending ? "Saving..." : "Save Company Profile"}
                </Button>
              </div>
            </form>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default CompanyProfile;

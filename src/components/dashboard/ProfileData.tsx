import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Mail, Phone, Calendar, User, Building, GraduationCap, Edit } from 'lucide-react';
import { useCurrentUserProfile } from '@/hooks/useProfile';
import { useNavigate } from 'react-router-dom';

interface ProfileDataType {
  bio?: string;
  skills?: string[];
  experience?: any[];
  education?: any[];
  projects?: any[];
  certifications?: any[];
  languages?: string[];
  interests?: string[];
  availability?: string;
  expectedSalary?: number;
}

interface LocationType {
  city?: string;
  state?: string;
  country?: string;
}

const ProfileData: React.FC = () => {
  const { data: profile, isLoading, error } = useCurrentUserProfile();
  const navigate = useNavigate();

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <p className="text-gray-500">Loading profile data...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <p className="text-red-500">Error loading profile data: {error.message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Early return if profile is not available
  if (!profile) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <p className="text-gray-500">Profile data not available</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Safely parse profile_data and location
  const profileData: ProfileDataType = profile.profile_data 
    ? (typeof profile.profile_data === 'object' ? profile.profile_data as ProfileDataType : {})
    : {};
    
  const location: LocationType = profile.location 
    ? (typeof profile.location === 'object' ? profile.location as LocationType : {})
    : {};

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not specified';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Not specified';
    }
  };

  const handleEditProfile = () => {
    navigate('/edit-profile');
  };

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Basic Information
            </CardTitle>
            <Button 
              onClick={handleEditProfile}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium">{profile.email || 'Not provided'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-medium">{profile.phone_number || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Date of Birth</p>
              <p className="font-medium">{formatDate(profile.date_of_birth)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-medium">
                {location.city && location.state && location.country
                  ? `${location.city}, ${location.state}, ${location.country}`
                  : 'Not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <GraduationCap className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">College</p>
              <p className="font-medium">{profile.college_name || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Building className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Role</p>
              <p className="font-medium">{profile.role || 'Not specified'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bio */}
      {profileData.bio && (
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{profileData.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Skills */}
      {profileData.skills && profileData.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profileData.skills.map((skill, index) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Experience */}
      {profileData.experience && profileData.experience.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profileData.experience.map((exp: any, index: number) => (
              <div key={index} className="border-l-2 border-blue-200 pl-4">
                <h4 className="font-semibold">{exp.position || 'Position'}</h4>
                <p className="text-blue-600">{exp.company || 'Company'}</p>
                <p className="text-sm text-gray-500">
                  {exp.startDate || 'Start'} - {exp.endDate || 'End'}
                </p>
                {exp.description && (
                  <p className="text-gray-700 mt-2">{exp.description}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {profileData.education && profileData.education.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Education</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profileData.education.map((edu: any, index: number) => (
              <div key={index} className="border-l-2 border-green-200 pl-4">
                <h4 className="font-semibold">{edu.degree || 'Degree'}</h4>
                <p className="text-green-600">{edu.institution || 'Institution'}</p>
                <p className="text-sm text-gray-500">
                  {edu.startYear || 'Start'} - {edu.endYear || 'End'}
                </p>
                {edu.gpa && (
                  <p className="text-gray-700">GPA: {edu.gpa}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProfileData;

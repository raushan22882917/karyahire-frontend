
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Calendar, MapPin, Briefcase } from 'lucide-react';

interface ProfileDataProps {
  profile?: any;
}

const ProfileData = ({ profile }: ProfileDataProps) => {
  if (!profile) {
    return null;
  }

  const { role, college_name, date_of_birth, location, profile_data } = profile;
  const profileLocation = location as { city?: string, country?: string } | undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Briefcase className="h-4 w-4 text-gray-500" />
            <span className="font-medium">Role</span>
          </div>
          <Badge variant={role === 'recruiter' ? 'default' : 'secondary'}>
            {role || 'Candidate'}
          </Badge>
        </div>

        {college_name && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="h-4 w-4 text-gray-500" />
              <span className="font-medium">College</span>
            </div>
            <p className="text-gray-700">{college_name}</p>
          </div>
        )}

        {date_of_birth && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="font-medium">Date of Birth</span>
            </div>
            <p className="text-gray-700">{new Date(date_of_birth).toLocaleDateString()}</p>
          </div>
        )}

        {profileLocation && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="font-medium">Location</span>
            </div>
            <p className="text-gray-700">
              {profileLocation.city && profileLocation.country
                ? `${profileLocation.city}, ${profileLocation.country}`
                : 'Not specified'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileData;

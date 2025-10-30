
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Phone, MapPin, Edit } from 'lucide-react';

interface ProfileHeaderProps {
  profile?: any;
  onEditClick?: () => void;
}

const ProfileHeader = ({ profile, onEditClick }: ProfileHeaderProps) => {
  if (!profile) {
    return null;
  }

  const { full_name, email, phone_number, location, avatar_url } = profile;
  const initial = full_name ? full_name[0].toUpperCase() : email ? email[0].toUpperCase() : '?';
  const profileLocation = location as { city?: string, country?: string } | undefined;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Profile Information</CardTitle>
        {onEditClick && (
          <Button variant="outline" size="sm" onClick={onEditClick}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={avatar_url ?? undefined} alt={full_name ?? 'user-avatar'} />
            <AvatarFallback className="text-xl bg-slate-700 text-white">
              {initial}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{full_name || 'User'}</h2>
            <div className="flex items-center text-gray-600 space-x-4 mt-2">
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                <span>{email}</span>
              </div>
              {phone_number && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  <span>{phone_number}</span>
                </div>
              )}
              {profileLocation?.city && (
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>{`${profileLocation.city}, ${profileLocation.country}`}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileHeader;

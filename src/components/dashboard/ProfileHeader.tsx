
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrentUserProfile } from '@/hooks/useProfile';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Phone, MapPin, Building2 } from 'lucide-react';

const ProfileHeader = () => {
  const { userProfile } = useAuth();
  const { data: profileData } = useCurrentUserProfile();

  if (!userProfile) {
    return null;
  }

  const { full_name, email, phone_number, location, avatar_url, role } = userProfile;
  const initial = full_name ? full_name[0].toUpperCase() : email ? email[0].toUpperCase() : '?';
  const profileLocation = location as { city?: string, country?: string } | undefined;

  // Use company logo for recruiters, avatar for candidates
  const imageUrl = role === 'recruiter' ? profileData?.company_logo : avatar_url;

  return (
    <div className="flex items-center space-x-4 mb-8">
      <Avatar className="h-24 w-24 border-2 border-blue-400">
        <AvatarImage src={imageUrl ?? undefined} alt={full_name ?? 'user-avatar'} />
        <AvatarFallback className="text-3xl bg-slate-700 text-white">
          {role === 'recruiter' ? <Building2 className="h-12 w-12" /> : initial}
        </AvatarFallback>
      </Avatar>
      <div>
        <h1 className="text-3xl font-bold text-white">
          {role === 'recruiter' ? profileData?.company_name || 'Company' : full_name}
        </h1>
        <div className="flex items-center text-gray-400 space-x-4 mt-2">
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
  );
};

export default ProfileHeader;

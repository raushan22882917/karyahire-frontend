import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const ProfileMinimal = () => {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Get avatar URL from userProfile if available
    if (userProfile?.avatar_url) {
      const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(userProfile.avatar_url);
      setAvatarUrl(publicUrlData?.publicUrl || null);
    } else {
      setAvatarUrl(null);
    }
  }, [userProfile]);

  const handleAvatarEditClick = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };
  
  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setAvatarUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: filePath })
        .eq('id', user.id);
      if (updateError) throw updateError;
      
      // Get the new public URL
      const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setAvatarUrl(publicUrlData?.publicUrl || null);
      
      // Note: The userProfile will be automatically updated by the AuthContext
      // You might want to trigger a refresh of the auth context here if needed
    } catch (err) {
      console.error('Error uploading avatar:', err);
      // Optionally show error to user
    } finally {
      setAvatarUploading(false);
    }
  };

  if (!user) return <div className="text-center py-10">Please log in to view your profile.</div>;
  if (!userProfile) return <div className="text-center py-10">Loading profile...</div>;
  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-6 pb-6 border-b border-gray-700/50">
        <div className="relative h-20 w-20 rounded-full bg-gray-800/50 border border-gray-700/50 overflow-hidden flex items-center justify-center">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile" className="h-20 w-20 object-cover" />
          ) : (
            <div className="h-10 w-10 bg-gray-700/50 rounded-full" />
          )}
          <button
            type="button"
            className="absolute bottom-1 right-1 bg-gray-800 rounded-full p-1 shadow hover:bg-orange-500/20 transition-all border border-gray-700/50"
            onClick={handleAvatarEditClick}
            disabled={avatarUploading}
            title="Change profile image"
          >
            <svg className="h-5 w-5 text-orange-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a4 4 0 01-2.828 1.172H7v-2a4 4 0 011.172-2.828z" /></svg>
          </button>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={handleAvatarFileChange}
            disabled={avatarUploading}
          />
          {avatarUploading && (
            <div className="absolute inset-0 bg-gray-900/90 flex items-center justify-center">
              <span className="text-sm font-medium text-orange-300">Uploading...</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="text-2xl font-bold text-orange-50">{userProfile?.full_name || 'None'}</div>
          <div className="text-orange-100/80 font-medium mt-1">{userProfile?.email || 'None'}</div>
        </div>
      </div>
    </div>
  );
};

export default ProfileMinimal;

import { Profile } from '@/contexts/AuthContext';

export type UserRole = 'candidate' | 'recruiter' | 'admin';

/**
 * Check if user has a specific role
 */
export const hasRole = (userProfile: Profile | null, role: UserRole): boolean => {
  return userProfile?.role === role;
};

/**
 * Check if user is admin
 */
export const isAdmin = (userProfile: Profile | null): boolean => {
  return hasRole(userProfile, 'admin');
};

/**
 * Check if user is recruiter
 */
export const isRecruiter = (userProfile: Profile | null): boolean => {
  return hasRole(userProfile, 'recruiter');
};

/**
 * Check if user is candidate
 */
export const isCandidate = (userProfile: Profile | null): boolean => {
  return hasRole(userProfile, 'candidate');
};

/**
 * Get the appropriate dashboard route for a user based on their role
 */
export const getDashboardRoute = (userProfile: Profile | null): string => {
  if (!userProfile?.role) {
    return '/auth';
  }

  switch (userProfile.role) {
    case 'admin':
      return '/admin-dashboard';
    case 'recruiter':
      return '/recruiter-dashboard';
    case 'candidate':
    default:
      return '/dashboard';
  }
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (userProfile: Profile | null, roles: UserRole[]): boolean => {
  if (!userProfile?.role) {
    return false;
  }
  return roles.includes(userProfile.role as UserRole);
};

/**
 * Get user role display name
 */
export const getRoleDisplayName = (role: string | null | undefined): string => {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'recruiter':
      return 'Recruiter';
    case 'candidate':
      return 'Candidate';
    default:
      return 'User';
  }
};

/**
 * Get role color for UI components
 */
export const getRoleColor = (role: string | null | undefined): string => {
  switch (role) {
    case 'admin':
      return 'text-red-400 bg-red-500/20 border-red-500/30';
    case 'recruiter':
      return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    case 'candidate':
      return 'text-green-400 bg-green-500/20 border-green-500/30';
    default:
      return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
  }
};

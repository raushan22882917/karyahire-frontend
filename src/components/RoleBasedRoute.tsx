import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

interface RoleBasedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
  redirectTo?: string;
}

const RoleBasedRoute = ({ children, allowedRoles, redirectTo }: RoleBasedRouteProps) => {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If no profile or role, redirect to auth to complete setup
  if (!userProfile || !userProfile.role) {
    return <Navigate to="/auth" replace />;
  }

  // Check if user's role is allowed
  if (!allowedRoles.includes(userProfile.role)) {
    // Redirect based on user role
    if (userProfile.role === 'recruiter') {
      return <Navigate to="/recruiter-dashboard" replace />;
    } else if (userProfile.role === 'admin') {
      return <Navigate to="/admin-dashboard" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export default RoleBasedRoute;
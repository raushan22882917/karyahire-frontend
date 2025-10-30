import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const DashboardRedirect = () => {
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

  // Redirect based on user role
  if (userProfile.role === 'recruiter') {
    return <Navigate to="/recruiter-dashboard" replace />;
  } else if (userProfile.role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  } else {
    return <Navigate to="/dashboard" replace />;
  }
};

export default DashboardRedirect;
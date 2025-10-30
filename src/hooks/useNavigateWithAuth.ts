
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export const useNavigateWithAuth = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const navigateWithAuth = (path: string, requireAuth: boolean = false) => {
    if (requireAuth && !user) {
      navigate('/auth');
      return;
    }
    navigate(path);
  };

  // Return the navigate function directly for backward compatibility
  return navigate;
};

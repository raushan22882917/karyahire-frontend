import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Brain, Menu, X, User, LogOut, Settings, Shield, ChevronDown, Bell, BellOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import logo from '/white-logo.png';

import { formatDistanceToNow } from 'date-fns';

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  

  useEffect(() => {
    async function fetchAvatar() {
      if (userProfile?.avatar_url) {
        const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(userProfile.avatar_url);
        setAvatarUrl(publicUrlData?.publicUrl || null);
      } else {
        setAvatarUrl(null);
      }
    }
    fetchAvatar();
  }, [userProfile]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleNotifications = () => {
    setNotificationsEnabled(!notificationsEnabled);
  };

  const isRecruiter = userProfile?.role === 'recruiter';

  // Get first letter of user's name or email
  const getUserInitial = () => {
    if (userProfile?.full_name) {
      return userProfile.full_name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <nav className="bg-gradient-to-r from-gray-900 to-black shadow-lg border-b border-orange-500/20 sticky top-0 z-50 backdrop-blur-sm relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <img src={logo} alt="karyahire Logo" className="h-10 object-contain" />
            <span className="text-white text-2xl font-bold">KaryaHire</span>
          </Link>

          {/* Centered Navigation Links - Desktop */}
          <div className="hidden md:flex items-center justify-center flex-1 px-8">
            <div className="flex items-center space-x-8 bg-black/50 backdrop-blur-sm rounded-full px-6 py-2 shadow-sm border border-orange-500/20">
                             <Link 
                 to="/" 
                 className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105 cursor-pointer"
                 onClick={() => console.log('Home button clicked, navigating to home')}
               >
                 Home
               </Link>
               
               <Link to="/jobs" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 Jobs
               </Link>
               
               <Link to="/internship" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 Internships
               </Link>
               
               {/* <Link to="/remote" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 Remote Jobs
               </Link> */}
               
               <Link to="/company-questions" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 CompQuest
               </Link>
               
               <Link to="/news" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 News
               </Link>
               
               <Link to="/fan-facts" className="text-gray-300 hover:text-orange-400 transition-all duration-200 font-medium hover:scale-105">
                 Fan Facts
               </Link>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  className="relative hover:bg-white/10 rounded-full p-2"
                  onClick={() => navigate('/notifications')}
                  aria-label="View notifications"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5 text-orange-400" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                    3
                  </span>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center space-x-2 focus:outline-none">
                      {avatarUrl ? (
                        <img 
                          src={avatarUrl} 
                          alt={userProfile?.full_name || 'User'} 
                          className="h-9 w-9 rounded-full object-cover border-2 border-orange-500/50 shadow-sm hover:border-orange-400 transition-colors"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center text-white font-semibold">
                          {getUserInitial()}
                        </div>
                      )}
                      <ChevronDown className="h-4 w-4 text-gray-300" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-gray-900 border border-orange-500/20" align="end" forceMount>
                    <div className="px-4 py-3">
                      <p className="text-sm font-medium text-white">{userProfile?.full_name || 'User'}</p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-orange-500/20" />
                    <DropdownMenuItem asChild className="hover:bg-gray-800 focus:bg-gray-800">
                      <Link to="/dashboard" className="w-full cursor-pointer text-gray-300 hover:text-orange-400">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    
                  
                    <DropdownMenuItem 
                      onClick={handleSignOut} 
                      className="cursor-pointer text-red-400 hover:bg-gray-800 focus:bg-gray-800"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button 
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-6 font-medium"
                  onClick={() => navigate('/auth')}
                >
                  Join as Recruiter
                </Button>
                <Link to="/auth">
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-6 font-medium">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={toggleMenu} className="hover:bg-white/50 rounded-full">
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t bg-white/90 backdrop-blur-sm rounded-b-lg shadow-lg border-x border-b border-white/50">
            <div className="px-2 pt-2 pb-3 space-y-1">
                             <Link
                 to="/"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg cursor-pointer"
                 onClick={() => setIsMenuOpen(false)}
               >
                 Home
               </Link>
               
               <Link
                 to="/jobs"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 Jobs
               </Link>
               
               <Link
                 to="/internship"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 Internships
               </Link>
               
               {/* <Link
                 to="/remote"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 Remote Jobs
               </Link> */}
               
               <Link
                 to="/company-questions"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 CompQuest
               </Link>
               
               <Link
                 to="/news"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 News
               </Link>
               
               <Link
                 to="/fan-facts"
                 className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                 onClick={() => setIsMenuOpen(false)}
               >
                 Fan Facts
               </Link>
               
               {user ? (
                 <>
                  
                  <div className="border-t pt-2 mt-2">
                    <div className="px-3 py-2 text-sm text-slate-500">
                      {userProfile?.full_name || user?.email}
                    </div>
                    <Link
                      to={isRecruiter ? "/recruiter-dashboard" : "/dashboard"}
                      className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/settings"
                      className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <Link
                      to="/privacy"
                      className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Privacy Policy
                    </Link>
                    <button
                      onClick={() => {
                        toggleNotifications();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg flex items-center space-x-2"
                    >
                      {notificationsEnabled ? (
                        <Bell className="h-4 w-4" />
                      ) : (
                        <BellOff className="h-4 w-4" />
                      )}
                      <span>{notificationsEnabled ? 'Disable' : 'Enable'} Notifications</span>
                    </button>
                    <button
                      onClick={() => {
                        handleSignOut();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 font-medium rounded-lg"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/jobs"
                    className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Jobs
                  </Link>
                  <Link
                    to="/internship"
                    className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Internships
                  </Link>
                  {/* <Link
                    to="/remote"
                    className="block px-3 py-2 text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Remote Jobs
                  </Link> */}

                  

                  <div className="border-t pt-2 mt-2">
                    <button
                      onClick={() => {
                        navigate('/auth');
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all duration-200 font-medium rounded-lg"
                    >
                      Join as Recruiter
                    </button>
                    <Link
                      to="/auth"
                      className="block px-3 py-2 text-blue-600 font-medium hover:text-blue-700 hover:bg-blue-50 transition-all duration-200 rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;

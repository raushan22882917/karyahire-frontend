
import React from 'react';
import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';

const AuthNavbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-blue-500" />
            <span className="text-xl font-bold text-gray-900">karyahire</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-gray-600 hover:text-gray-900 transition-colors">
              Home
            </Link>
            <Link to="/jobs" className="text-gray-600 hover:text-gray-900 transition-colors">
              Jobs
            </Link>
            <Link to="/projects" className="text-gray-600 hover:text-gray-900 transition-colors">
              Projects
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AuthNavbar;

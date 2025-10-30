import { Link } from "react-router-dom";
import { Mail, Lock, FileText, HelpCircle, MessageSquare, Settings, Building2 } from "lucide-react";

const RecruiterFooter = () => (
  <footer className="bg-gradient-to-b from-gray-900 to-gray-900/95 border-t border-gray-800 py-12 mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Company Info */}
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center mb-4 space-x-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-white">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
              </svg>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">karyahire</span>
          </div>
          <p className="text-gray-400 max-w-md leading-relaxed text-sm">
            AI-Powered recruitment platform helping companies find the perfect candidates through intelligent matching and streamlined hiring processes.
          </p>
          <div className="mt-4 flex space-x-4">
            <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">
              <span className="sr-only">Twitter</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </a>
            <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">
              <span className="sr-only">GitHub</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.699 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
            </a>
            <a href="#" className="text-gray-400 hover:text-orange-400 transition-colors">
              <span className="sr-only">LinkedIn</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Quick Links</h3>
          <div className="space-y-3 text-sm">
            <Link to="/post-job" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <FileText className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Post a Job</span>
            </Link>
            <Link to="/view-applicants" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <MessageSquare className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>View Applicants</span>
            </Link>
            <Link to="/company-profile" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <Building2 className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Company Profile</span>
            </Link>
            <Link to="/settings" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <Settings className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Settings</span>
            </Link>
          </div>
        </div>

        {/* Support */}
        <div>
          <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Support</h3>
          <div className="space-y-3 text-sm">
            <Link to="/contact" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <Mail className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Contact Support</span>
            </Link>
            <Link to="/help" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <HelpCircle className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Help Center</span>
            </Link>
            <Link to="/privacy" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <Lock className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Privacy Policy</span>
            </Link>
            <Link to="/terms" className="flex items-center space-x-2 text-gray-400 hover:text-orange-400 transition-colors group">
              <FileText className="h-4 w-4 text-orange-400/80 group-hover:text-orange-400 transition-colors" />
              <span>Terms of Service</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
        <div className="text-sm text-gray-500 mb-4 md:mb-0">
          <p>&copy; {new Date().getFullYear()} karyahire. All rights reserved.</p>
        </div>
        <div className="flex space-x-6 text-sm">
          <Link to="/privacy" className="text-gray-500 hover:text-orange-400 transition-colors">Privacy</Link>
          <Link to="/terms" className="text-gray-500 hover:text-orange-400 transition-colors">Terms</Link>
          <Link to="/contact" className="text-gray-500 hover:text-orange-400 transition-colors">Contact</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default RecruiterFooter;
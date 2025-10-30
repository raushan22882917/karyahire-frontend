import { Link } from "react-router-dom";
import { Mail, Lock, FileText, MessageSquare, HelpCircle } from "lucide-react";

const Footer = () => (
  <footer className="bg-gradient-to-br from-gray-900 to-black py-16 text-gray-100 border-t border-orange-500/20">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        {/* Logo & Description */}
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center mb-6">
            <img src="/white-logo.png" alt="karyahire Logo" className="h-12 object-contain" />
            <span className="text-white text-xl font-bold ml-3 font-heading">KaryaHire</span>
          </div>
          <p className="max-w-md leading-relaxed text-gray-300 font-body">
            AI-Powered Career Launchpad for the Next Generation. Connecting talent with opportunity through intelligent matching and personalized guidance.
          </p>
        </div>

        {/* Support Links */}
        <div>
          <h3 className="text-heading-4 font-heading mb-6 text-orange-400">Support</h3>
          <div className="space-y-4">
            <Link to="/contact" className="flex items-center space-x-3 hover:text-orange-400 transition-colors text-gray-300 group font-body">
              <Mail className="h-5 w-5 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>Contact Us</span>
            </Link>
            <Link to="/privacy" className="flex items-center space-x-3 hover:text-orange-400 transition-colors text-gray-300 group font-body">
              <Lock className="h-5 w-5 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>Privacy Policy</span>
            </Link>
            <Link to="/terms" className="flex items-center space-x-3 hover:text-orange-400 transition-colors text-gray-300 group font-body">
              <FileText className="h-5 w-5 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>Terms of Service</span>
            </Link>
            <a href="/faq" className="flex items-center space-x-3 hover:text-orange-400 transition-colors text-gray-300 group font-body">
              <HelpCircle className="h-5 w-5 text-orange-400 group-hover:scale-110 transition-transform" />
              <span>FAQ</span>
            </a>
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div>
          <h3 className="text-heading-4 font-heading mb-6 text-orange-400">Stay Updated</h3>
          <p className="mb-6 text-body-sm font-body text-gray-300">
            Get job alerts and career tips straight to your inbox.
          </p>
          <form className="flex flex-col space-y-3">
            <div className="relative">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full px-5 py-3 bg-gray-800/50 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all backdrop-blur-sm font-body"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Mail className="h-5 w-5 text-orange-400/70" />
              </div>
            </div>
            <button
              type="submit"
              className="w-full px-5 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg font-semibold transition-all shadow-lg hover:shadow-orange-500/20 hover:-translate-y-0.5 text-white flex items-center justify-center space-x-2 font-body"
            >
              <span>Subscribe</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      {/* Social Media Icons */}
      <div className="flex justify-center space-x-6 mb-8">
        <a href="https://linkedin.com/company/karyahire" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-orange-400 transition-colors hover:scale-110 transform" aria-label="LinkedIn">
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
        <a href="https://twitter.com/karyahire" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-orange-400 transition-colors hover:scale-110 transform" aria-label="Twitter">
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63a9.935 9.935 0 002.748-2.71z" />
          </svg>
        </a>
        <a href="https://github.com/karyahire" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-orange-400 transition-colors hover:scale-110 transform" aria-label="GitHub">
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.699 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
          </svg>
        </a>
      </div>

      {/* Footer Bottom */}
      <div className="border-t border-orange-500/20 pt-8 text-center">
        <p className="text-body-sm font-body text-gray-400">
          &copy; {new Date().getFullYear()} karyahire. All rights reserved.
          <span className="mx-2 text-orange-400/50">•</span>
          <a href="/privacy" className="hover:text-orange-400 transition-colors">Privacy Policy</a>
          <span className="mx-2 text-orange-400/50">•</span>
          <a href="/terms" className="hover:text-orange-400 transition-colors">Terms of Service</a>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;

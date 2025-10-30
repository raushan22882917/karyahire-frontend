import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, User, Building, Users, Briefcase, TrendingUp, CheckCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AuthNavbar from '@/components/AuthNavbar';
import AuthFooter from '@/components/AuthFooter';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signUp, signIn, user, userProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user && userProfile) {
      console.log('User authenticated, redirecting to dashboard');
      console.log('User role:', userProfile.role);
      if (userProfile.role === 'recruiter') {
        console.log('Redirecting recruiter to /recruiter-dashboard');
        navigate('/recruiter-dashboard');
      } else if (userProfile.role === 'admin') {
        console.log('Redirecting admin to /admin-dashboard');
        navigate('/admin-dashboard');
      } else {
        console.log('Redirecting candidate to / (home page)');
        navigate('/');
      }
    }
  }, [user, userProfile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        console.log('Attempting sign up with:', { email, role, companyName });
        
        if (!fullName.trim()) {
          setError('Full name is required');
          setLoading(false);
          return;
        }
        
        if (role === 'recruiter' && !companyName.trim()) {
          setError('Company name is required for recruiters');
          setLoading(false);
          return;
        }

        const { error } = await signUp(email, password, fullName, role, companyName, companyWebsite);
        if (error) {
          console.error('Sign up error:', error);
          if (error.message.includes('User already registered')) {
            setError('An account with this email already exists. Please sign in instead.');
          } else if (error.message.includes('Password should be at least')) {
            setError('Password should be at least 6 characters long');
          } else if (error.message.includes('Invalid email')) {
            setError('Please enter a valid email address');
          } else {
            setError(error.message || 'Failed to create account. Please try again.');
          }
        } else {
          toast({
            title: "Account created successfully!",
            description: "Please check your email for verification link.",
          });
          setError('');
        }
      } else {
        console.log('Attempting sign in with:', email);
        const { error } = await signIn(email, password);
        if (error) {
          console.error('Sign in error:', error);
          if (error.message.includes('Invalid login credentials')) {
            setError('Invalid email or password. Please check and try again.');
          } else if (error.message.includes('Email not confirmed')) {
            setError('Please check your email and click the verification link before signing in.');
          } else {
            setError(error.message || 'Failed to sign in. Please try again.');
          }
        } else {
          console.log('Sign in successful, user should be redirected automatically');
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setRole('candidate');
    setCompanyName('');
    setCompanyWebsite('');
    setError('');
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    resetForm();
  };

  const features = [
    {
      icon: <Users className="h-6 w-6" />,
      title: "Connect with Top Talent",
      description: "Access a network of skilled professionals ready to take on your projects."
    },
    {
      icon: <Briefcase className="h-6 w-6" />,
      title: "Find Your Dream Job",
      description: "Discover opportunities that match your skills and career aspirations."
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "AI-Powered Matching",
      description: "Our intelligent system matches you with the perfect opportunities."
    }
  ];

  const benefits = [
    "AI-powered job matching",
    "Skill development resources",
    "Real-time collaboration tools",
    "Career mentorship",
    "Global opportunities",
    "Secure payments"
  ];

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Navigation />
      
      <div className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Hero Content */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                {isSignUp ? (
                  <>
                    Join karyahire <span className="text-orange-500">Today</span>
                  </>
                ) : (
                  <>
                    Welcome <span className="text-orange-500">Back</span>
                  </>
                )}
              </h1>
              <p className="text-xl text-gray-400 mb-8">
                {isSignUp 
                  ? 'Connect with opportunities that match your skills and accelerate your career growth.'
                  : 'Sign in to continue your journey with karyahire.'
                }
              </p>
            </div>

            {/* Features */}
            <div className="space-y-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-900 rounded-lg flex items-center justify-center border border-orange-500/20">
                    {React.cloneElement(feature.icon, { className: 'h-6 w-6 text-orange-500' })}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Benefits List */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-orange-500/20">
              <h3 className="font-semibold text-white mb-4">Why Choose karyahire?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-orange-500 flex-shrink-0" />
                    <span className="text-gray-400 text-sm">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right side - Auth Form */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              <Card className="bg-gray-900 border border-orange-500/20 shadow-xl">
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-center text-white">
                  {isSignUp ? 'Create an account' : 'Sign in to your account'}
                </CardTitle>
                <CardDescription className="text-center text-gray-400">
                  {isSignUp 
                    ? 'Enter your information to create an account'
                    : 'Enter your email and password to sign in'}
                </CardDescription>
                <CardContent>
                  {isSignUp && (
                    <Tabs value={role} onValueChange={(value) => setRole(value as 'candidate' | 'recruiter')} className="mb-6">
                      <TabsList className="grid w-full grid-cols-2 bg-gray-800 p-1 border border-gray-700">
                        <TabsTrigger 
                          value="candidate" 
                          className={`py-3 ${role === 'candidate' ? 'bg-gray-900 text-orange-500' : 'text-gray-400 hover:text-white'}`}
                          onClick={() => setRole('candidate')}
                        >
                          <User className="h-5 w-5 mr-2" />
                          I'm a Candidate
                        </TabsTrigger>
                        <TabsTrigger 
                          value="recruiter" 
                          className={`py-3 ${role === 'recruiter' ? 'bg-gray-900 text-orange-500' : 'text-gray-400 hover:text-white'}`}
                          onClick={() => setRole('recruiter')}
                        >
                          <Building className="h-5 w-5 mr-2" />
                          I'm a Recruiter
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {isSignUp && (
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-gray-700">Full Name *</Label>
                        <Input
                          id="fullName"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          className="bg-white border-gray-300 text-gray-900"
                          placeholder="Enter your full name"
                        />
                      </div>
                    )}

                    {isSignUp && role === 'recruiter' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="companyName" className="text-gray-700">Company Name *</Label>
                          <Input
                            id="companyName"
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            required
                            className="bg-white border-gray-300 text-gray-900"
                            placeholder="Enter your company name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="companyWebsite" className="text-gray-700">Company Website (Optional)</Label>
                          <Input
                            id="companyWebsite"
                            type="url"
                            value={companyWebsite}
                            onChange={(e) => setCompanyWebsite(e.target.value)}
                            className="bg-white border-gray-300 text-gray-900"
                            placeholder="https://yourcompany.com"
                          />
                        </div>
                      </>
                    )}
                    
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-700">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-white border-gray-300 text-gray-900"
                        placeholder="Enter your email"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-gray-700">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="bg-white border-gray-300 text-gray-900"
                        placeholder="Enter your password (min. 6 characters)"
                      />
                    </div>

                    {error && (
                      <Alert variant="destructive" className="mb-6 bg-red-900/50 border-red-800">
                        <AlertDescription className="text-sm text-red-200">
                          {error}
                        </AlertDescription>
                      </Alert>
                    )}

                    <Button 
                      type="submit" 
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-lg transition-colors duration-300"
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </span>
                      ) : isSignUp ? 'Create Account' : 'Sign In'}
                    </Button>
                  </form>

                  <div className="mt-6 text-center text-sm text-gray-400">
                    <a href="#" className="font-medium text-orange-500 hover:text-orange-400 transition-colors duration-300">
                      Forgot your password?
                    </a>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full mt-4 border-orange-500 text-orange-500 hover:bg-orange-500/10 py-6 text-lg transition-colors duration-300"
                    onClick={toggleMode}
                    disabled={loading}
                  >
                    {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Auth;

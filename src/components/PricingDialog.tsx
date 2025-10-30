import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, DollarSign, IndianRupee, Check, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { RazorpayButton } from "./RazorpayButton";
import { InternationalPaymentButton } from "./InternationalPaymentButton";
import { PaymentDebugPanel } from "./PaymentDebugPanel";
import { env } from "@/config/env";

interface PricingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'jobseeker' | 'recruiter' | 'student';
}

interface Country {
  code: string;
  name: string;
  currency: 'INR' | 'USD';
  symbol: string;
  exchangeRate: number;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  priceUSD: number;
  features: string[];
  popular?: boolean;
  duration: 'monthly' | 'quarterly';
}

const countries: Country[] = [
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', exchangeRate: 83.5 },
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', exchangeRate: 1 },
  { code: 'CA', name: 'Canada', currency: 'USD', symbol: '$', exchangeRate: 1.35 },
  { code: 'GB', name: 'United Kingdom', currency: 'USD', symbol: '$', exchangeRate: 0.79 },
  { code: 'AU', name: 'Australia', currency: 'USD', symbol: '$', exchangeRate: 1.52 },
  { code: 'DE', name: 'Germany', currency: 'USD', symbol: '$', exchangeRate: 0.92 },
  { code: 'FR', name: 'France', currency: 'USD', symbol: '$', exchangeRate: 0.92 },
  { code: 'JP', name: 'Japan', currency: 'USD', symbol: '$', exchangeRate: 150.5 },
  { code: 'SG', name: 'Singapore', currency: 'USD', symbol: '$', exchangeRate: 1.35 },
  { code: 'AE', name: 'United Arab Emirates', currency: 'USD', symbol: '$', exchangeRate: 3.67 },
];

// Job Seeker Plans
const jobSeekerPlans: SubscriptionPlan[] = [
  {
    id: 'basic_monthly',
    name: 'Basic',
    description: 'Perfect for getting started',
    priceUSD: 9.99,
    duration: 'monthly',
    features: [
      'Up to 10 applications per day',
      'Basic job matching',
      'Email support',
      'Resume builder',
      'Job search filters'
    ],
    popular: false
  },
  {
    id: 'basic_quarterly',
    name: 'Basic',
    description: 'Perfect for getting started',
    priceUSD: 24.99,
    duration: 'quarterly',
    features: [
      'Up to 10 applications per day',
      'Basic job matching',
      'Email support',
      'Resume builder',
      'Job search filters',
      'Save 17% with quarterly billing'
    ],
    popular: false
  },
  {
    id: 'pro_monthly',
    name: 'Pro',
    description: 'For serious job seekers',
    priceUSD: 19.99,
    duration: 'monthly',
    features: [
      'Unlimited applications',
      'Advanced AI job matching',
      'Priority email & chat support',
      'Resume builder with AI optimization',
      'Advanced job search filters',
      'AI-powered job recommendations'
    ],
    popular: true
  },
  {
    id: 'pro_quarterly',
    name: 'Pro',
    description: 'For serious job seekers',
    priceUSD: 49.99,
    duration: 'quarterly',
    features: [
      'Unlimited applications',
      'Advanced AI job matching',
      'Priority email & chat support',
      'Resume builder with AI optimization',
      'Advanced job search filters',
      'AI-powered job recommendations',
      'Save 17% with quarterly billing'
    ],
    popular: true
  },
  {
    id: 'enterprise_monthly',
    name: 'Enterprise',
    description: 'For professionals who want the best',
    priceUSD: 39.99,
    duration: 'monthly',
    features: [
      'Everything in Pro',
      'Dedicated account manager',
      '24/7 priority support',
      'Custom resume templates',
      'Personalized career coaching',
      'LinkedIn profile optimization',
      'Premium job alerts'
    ],
    popular: false
  },
  {
    id: 'enterprise_quarterly',
    name: 'Enterprise',
    description: 'For professionals who want the best',
    priceUSD: 99.99,
    duration: 'quarterly',
    features: [
      'Everything in Pro',
      'Dedicated account manager',
      '24/7 priority support',
      'Custom resume templates',
      'Personalized career coaching',
      'LinkedIn profile optimization',
      'Premium job alerts',
      'Save 17% with quarterly billing'
    ],
    popular: false
  }
];

// Recruiter Plans
const recruiterPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    priceUSD: 0,
    duration: 'monthly',
    features: [
      '1 job posting',
      'Basic analytics',
      'Email support',
      'Standard templates'
    ],
    popular: false
  },
  {
    id: 'professional_monthly',
    name: 'Professional',
    description: 'For growing companies',
    priceUSD: 29.99,
    duration: 'monthly',
    features: [
      '10 job postings',
      'Advanced analytics',
      'Priority email support',
      'Custom templates',
      'Candidate screening',
      'AI-powered candidate matching'
    ],
    popular: true
  },
  {
    id: 'professional_quarterly',
    name: 'Professional',
    description: 'For growing companies',
    priceUSD: 74.99,
    duration: 'quarterly',
    features: [
      '10 job postings',
      'Advanced analytics',
      'Priority email support',
      'Custom templates',
      'Candidate screening',
      'AI-powered candidate matching',
      'Save 17% with quarterly billing'
    ],
    popular: true
  },
  {
    id: 'enterprise_monthly',
    name: 'Enterprise',
    description: 'For large organizations',
    priceUSD: 99.99,
    duration: 'monthly',
    features: [
      '50 job postings',
      'Advanced analytics & reporting',
      '24/7 priority support',
      'Custom branding',
      'AI-powered candidate matching',
      'Advanced screening tools',
      'Team collaboration',
      'API access'
    ],
    popular: false
  },
  {
    id: 'enterprise_quarterly',
    name: 'Enterprise',
    description: 'For large organizations',
    priceUSD: 249.99,
    duration: 'quarterly',
    features: [
      '50 job postings',
      'Advanced analytics & reporting',
      '24/7 priority support',
      'Custom branding',
      'AI-powered candidate matching',
      'Advanced screening tools',
      'Team collaboration',
      'API access',
      'Save 17% with quarterly billing'
    ],
    popular: false
  }
];

// Student Plans
const studentPlans: SubscriptionPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Perfect for getting started',
    priceUSD: 4.99,
    duration: 'monthly',
    features: [
      '5 Resume Analyses',
      '3 Auto-Apply Jobs',
      'Basic Job Matching',
      'Email Support'
    ],
    popular: false
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For serious students',
    priceUSD: 9.99,
    duration: 'monthly',
    features: [
      'Unlimited Resume Analyses',
      '10 Auto-Apply Jobs',
      'Advanced Job Matching',
      'Priority Support',
      'Resume Builder',
      'AI-powered job recommendations'
    ],
    popular: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For ambitious students',
    priceUSD: 19.99,
    duration: 'monthly',
    features: [
      'Unlimited Resume Analyses',
      'Unlimited Auto-Apply Jobs',
      'Premium Job Matching',
      '24/7 Priority Support',
      'Resume Builder Pro',
      '1:1 Career Coaching',
      'Premium job alerts'
    ],
    popular: false
  }
];

export function PricingDialog({ isOpen, onClose, type = 'jobseeker' }: PricingDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [selectedDuration, setSelectedDuration] = useState<'monthly' | 'quarterly'>('monthly');
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  // Get plans based on type
  const getPlans = () => {
    switch (type) {
      case 'recruiter':
        return recruiterPlans;
      case 'student':
        return studentPlans;
      default:
        return jobSeekerPlans;
    }
  };

  const plans = getPlans();

  // Calculate price based on country and currency
  const getPrice = (plan: SubscriptionPlan, country: Country) => {
    if (plan.priceUSD === 0) return 0;
    if (country.currency === 'INR') {
      return Math.round(plan.priceUSD * country.exchangeRate);
    }
    return plan.priceUSD;
  };

  const getCurrencySymbol = (country: Country) => {
    return country.symbol;
  };

  const getAmountInPaise = (plan: SubscriptionPlan, country: Country) => {
    const price = getPrice(plan, country);
    if (country.currency === 'INR') {
      return price * 100; // Convert to paise
    }
    return Math.round(price * 100); // Convert USD cents
  };

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      setShowCountrySelector(false);
    }
  };

  const handleFreePlan = () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to access the free plan.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Free Plan Activated!",
      description: "You now have access to basic features. Upgrade for more benefits.",
    });
    onClose();
  };

  const filteredPlans = plans.filter(plan => 
    plan.duration === selectedDuration || plan.id === 'free'
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white">
            Choose Your Plan
          </DialogTitle>
          <p className="text-gray-400">Select the perfect plan for your needs</p>
        </DialogHeader>

        {/* Country Selector */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-orange-400" />
            <span className="text-white font-medium">Select your country:</span>
            <Button
              variant="outline"
              onClick={() => setShowCountrySelector(!showCountrySelector)}
              className="border-gray-600 text-gray-200 hover:bg-gray-800"
            >
              {selectedCountry.name} ({getCurrencySymbol(selectedCountry)})
            </Button>
          </div>
          
          {showCountrySelector && (
            <div className="mt-3 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {countries.map((country) => (
                  <Button
                    key={country.code}
                    variant="ghost"
                    onClick={() => handleCountryChange(country.code)}
                    className={`justify-start text-left ${
                      selectedCountry.code === country.code 
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' 
                        : 'text-gray-300 hover:bg-gray-700/50'
                    }`}
                  >
                    <span className="mr-2">
                      {country.currency === 'INR' ? <IndianRupee className="h-4 w-4" /> : <DollarSign className="h-4 w-4" />}
                    </span>
                    {country.name}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Duration Toggle - Only for jobseeker and recruiter */}
        {(type === 'jobseeker' || type === 'recruiter') && (
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <span className="text-white font-medium">Billing Cycle:</span>
              <div className="flex bg-gray-800 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDuration('monthly')}
                  className={`${
                    selectedDuration === 'monthly' 
                      ? 'bg-orange-500 text-white' 
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Monthly
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDuration('quarterly')}
                  className={`${
                    selectedDuration === 'quarterly' 
                      ? 'bg-orange-500 text-white' 
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Quarterly (Save 17%)
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <Card 
              key={plan.id}
              className={`relative ${
                plan.popular 
                  ? 'border-orange-500 ring-2 ring-orange-500/20 transform scale-105 z-10' 
                  : 'border-gray-700'
              } bg-gray-800/80 hover:border-orange-500/50 transition-all duration-300`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-orange-500 text-white text-xs font-bold px-3 py-1">
                    MOST POPULAR
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <CardTitle className="text-white">{plan.name}</CardTitle>
                <p className="text-gray-400 text-sm">{plan.description}</p>
              </CardHeader>
              
              <CardContent>
                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-3xl font-bold text-white">
                      {plan.priceUSD === 0 ? 'Free' : `${getCurrencySymbol(selectedCountry)}${getPrice(plan, selectedCountry)}`}
                    </span>
                    {plan.priceUSD > 0 && (
                      <span className="text-gray-400 ml-1">
                        /{plan.duration === 'monthly' ? 'month' : 'quarter'}
                      </span>
                    )}
                  </div>
                  {plan.duration === 'quarterly' && plan.priceUSD > 0 && (
                    <p className="text-green-400 text-sm mt-1">Save 17% with quarterly billing</p>
                  )}
                </div>
                
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="mt-auto">
                  {plan.priceUSD === 0 ? (
                    <Button
                      onClick={handleFreePlan}
                      className="w-full bg-gray-600 hover:bg-gray-700 text-white"
                    >
                      Get Started Free
                    </Button>
                  ) : selectedCountry.code === 'IN' ? (
                    <RazorpayButton
                      planId={plan.id}
                      planName={`${plan.name} ${plan.duration === 'monthly' ? 'Monthly' : 'Quarterly'}`}
                      amount={getAmountInPaise(plan, selectedCountry)}
                      features={plan.features}
                      isPopular={plan.popular}
                    />
                  ) : (
                    <InternationalPaymentButton
                      planId={plan.id}
                      planName={`${plan.name} ${plan.duration === 'monthly' ? 'Monthly' : 'Quarterly'}`}
                      amount={getAmountInPaise(plan, selectedCountry)}
                      currency={selectedCountry.currency as 'USD'}
                      features={plan.features}
                      isPopular={plan.popular}
                      countryCode={selectedCountry.code}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>All plans come with a 7-day money-back guarantee. Secure payment processing.</p>
          
          {/* Debug Panel Button - Only in development */}
          {env.IS_DEVELOPMENT && (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDebugPanel(true)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Debug Payment Config
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
      
      {/* Debug Panel */}
      <PaymentDebugPanel
        isOpen={showDebugPanel}
        onClose={() => setShowDebugPanel(false)}
      />
    </Dialog>
  );
} 
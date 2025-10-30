import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, MapPin, DollarSign, IndianRupee, Zap, Crown, Star } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { RazorpayButton } from "@/components/RazorpayButton";
import { InternationalPaymentButton } from "@/components/InternationalPaymentButton";

interface Country {
  code: string;
  name: string;
  currency: 'INR' | 'USD';
  symbol: string;
  exchangeRate: number;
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

const StudentSubscription = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [showCountrySelector, setShowCountrySelector] = useState(false);

  // Count-based plans instead of monthly subscriptions
  const plans = [
    {
      id: 'starter_pack',
      name: 'Starter Pack',
      priceUSD: 1.00,
      autoApplyCount: 10,
      features: [
        '10 Auto-Apply Jobs',
        'Basic Job Matching',
        'Email Support',
        'Resume Analysis (1 time)'
      ],
      buttonText: 'Get 10 Auto-Applies',
      popular: false,
      savings: null
    },
    {
      id: 'popular_pack',
      name: 'Popular Pack',
      priceUSD: 2.50,
      autoApplyCount: 25,
      features: [
        '25 Auto-Apply Jobs',
        'Advanced Job Matching',
        'Priority Support',
        'Resume Analysis (2 times)',
        'AI-powered recommendations'
      ],
      buttonText: 'Get 25 Auto-Applies',
      popular: true,
      savings: '17%'
    },
    {
      id: 'value_pack',
      name: 'Value Pack',
      priceUSD: 4.00,
      autoApplyCount: 50,
      features: [
        '50 Auto-Apply Jobs',
        'Premium Job Matching',
        'Priority Support',
        'Resume Analysis (3 times)',
        'AI-powered recommendations',
        'Interview preparation tools'
      ],
      buttonText: 'Get 50 Auto-Applies',
      popular: false,
      savings: '20%'
    },
    {
      id: 'unlimited_pack',
      name: 'Unlimited Pack',
      priceUSD: 5.00,
      autoApplyCount: 100,
      features: [
        '100 Auto-Apply Jobs',
        'Premium Job Matching',
        '24/7 Priority Support',
        'Unlimited Resume Analysis',
        'AI-powered recommendations',
        'Interview preparation tools',
        'Career coaching session'
      ],
      buttonText: 'Get 100 Auto-Applies',
      popular: false,
      savings: '50%'
    }
  ];

  // Calculate price based on country and currency
  const getPrice = (plan: any, country: Country) => {
    const basePrice = plan.priceUSD;
    if (country.currency === 'INR') {
      return Math.round(basePrice * country.exchangeRate);
    }
    return basePrice;
  };

  const getCurrencySymbol = (country: Country) => {
    return country.symbol;
  };

  const getAmountInPaise = (plan: any, country: Country) => {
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
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Zap className="h-12 w-12 text-yellow-400" />
            <h1 className="text-4xl font-bold text-white">
              Auto-Apply Job Packs
            </h1>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-6">
            Purchase auto-apply attempts and use them whenever you want. No monthly fees, no recurring charges.
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span>One-time purchase</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span>Never expires</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span>7-day money-back guarantee</span>
            </div>
          </div>
        </div>

        {/* Country Selector */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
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
              <div className="absolute top-full mt-2 p-4 bg-gray-800/90 rounded-lg border border-gray-700 z-50">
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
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

              {plan.savings && (
                <div className="absolute -top-3 right-3">
                  <Badge className="bg-green-500 text-white text-xs font-bold px-2 py-1">
                    SAVE {plan.savings}
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center">
                <CardTitle className="text-white text-xl">{plan.name}</CardTitle>
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-3xl font-bold text-white">
                    {getCurrencySymbol(selectedCountry)}{getPrice(plan, selectedCountry)}
                  </span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    <span className="text-2xl font-bold text-yellow-400">
                      {plan.autoApplyCount}
                    </span>
                    <span className="text-gray-400 text-sm">Auto-Applies</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    One-time purchase • No recurring fees
                  </p>
                </div>
              </CardHeader>

              <CardContent>
                <ul className="space-y-2 mb-4">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300 text-xs">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                {selectedCountry.code === 'IN' ? (
                  <RazorpayButton
                    planId={plan.id}
                    planName={plan.name}
                    amount={getAmountInPaise(plan, selectedCountry)}
                    features={plan.features}
                    isPopular={plan.popular}
                    autoApplyCount={plan.autoApplyCount}
                  />
                ) : (
                  <InternationalPaymentButton
                    planId={plan.id}
                    planName={plan.name}
                    amount={getAmountInPaise(plan, selectedCountry)}
                    currency={selectedCountry.currency as 'USD'}
                    features={plan.features}
                    isPopular={plan.popular}
                    countryCode={selectedCountry.code}
                    autoApplyCount={plan.autoApplyCount}
                  />
                )}
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Features Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Why Choose Our Student Plans?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">AI-Powered Resume Analysis</h3>
              <p className="text-gray-400">Get detailed insights and optimization tips for your resume</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Smart Job Matching</h3>
              <p className="text-gray-400">Find jobs that perfectly match your skills and experience</p>
            </div>
            <div className="text-center">
              <div className="bg-green-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Auto-Apply Feature</h3>
              <p className="text-gray-400">Automatically apply to matching jobs with customized applications</p>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default StudentSubscription;
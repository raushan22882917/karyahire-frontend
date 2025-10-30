import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Star, Zap, Building2, Users, BarChart3, Calendar, MapPin, DollarSign, IndianRupee } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RecruiterSidebar } from "@/components/RecruiterSidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { useRazorpayPayment } from "@/hooks/useRazorpayPayment";
import { RazorpayButton } from "@/components/RazorpayButton";
import { InternationalPaymentButton } from "@/components/InternationalPaymentButton";

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  priceUSD: number;
  jobPosts: number;
  features: string[];
  popular?: boolean;
  icon: React.ComponentType<any>;
  color: string;
  bgColor: string;
}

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

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "Perfect for getting started",
    priceUSD: 0,
    jobPosts: 1,
    features: [
      "1 job posting",
      "Basic analytics",
      "Email support",
      "Standard templates"
    ],
    popular: false,
    icon: Users,
    color: "text-gray-600",
    bgColor: "bg-gray-100"
  },
  {
    id: "professional",
    name: "Professional",
    description: "For growing companies",
    priceUSD: 29.99,
    jobPosts: 10,
    features: [
      "10 job postings",
      "Advanced analytics",
      "Priority email support",
      "Custom templates",
      "Candidate screening",
      "AI-powered candidate matching"
    ],
    popular: true,
    icon: Building2,
    color: "text-blue-600",
    bgColor: "bg-blue-100"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large organizations",
    priceUSD: 99.99,
    jobPosts: 50,
    features: [
      "50 job postings",
      "Advanced analytics & reporting",
      "24/7 priority support",
      "Custom branding",
      "AI-powered candidate matching",
      "Advanced screening tools",
      "Team collaboration",
      "API access"
    ],
    popular: false,
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-100"
  }
];

const Subscribe = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<string>("professional");
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [showCountrySelector, setShowCountrySelector] = useState(false);

  const { processPayment, isLoading, isScriptLoaded } = useRazorpayPayment({
    onSuccess: (subscriptionId) => {
      toast.success('Payment successful! Welcome to your new plan.');
      navigate('/recruiter-dashboard');
    },
    onError: (error) => {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    },
    onCancel: () => {
      toast.info('Payment was cancelled.');
    }
  });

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

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      toast.error("Please log in to subscribe");
      return;
    }

    try {
      const plan = subscriptionPlans.find(p => p.id === planId);
      if (!plan) throw new Error("Invalid plan selected");

      if (plan.id === "free") {
        // For free plan, just update the user's profile or show a success toast
        toast.success("You are now on the Free plan! Enjoy your free job posting.");
        navigate('/recruiter-dashboard');
        return;
      }

      // Create subscription record in database with pending status
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert([
          {
            user_id: user.id,
            plan_id: planId,
            plan_name: plan.name,
            job_posts_limit: plan.jobPosts,
            job_posts_used: 0,
            price: getPrice(plan, selectedCountry),
            currency: selectedCountry.currency,
            status: 'pending',
            payment_status: 'pending',
            country_code: selectedCountry.code,
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
          }
        ])
        .select()
        .single();

      if (subscriptionError) {
        console.error('Subscription creation error:', subscriptionError);
        throw new Error(subscriptionError.message);
      }

      // For India, use Razorpay
      if (selectedCountry.code === 'IN') {
        // The RazorpayButton will handle the payment
        return;
      }

      // For other countries, use the international payment button
      // The InternationalPaymentButton will handle the payment
      return;

    } catch (error) {
      console.error('Subscription error:', error);
      toast.error('Failed to create subscription. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Choose Your Subscription Plan
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Select the perfect plan for your hiring needs. All plans include a 7-day money-back guarantee.
          </p>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {subscriptionPlans.map((plan) => {
            const isCurrentPlan = userProfile?.subscription_plan === plan.id;
            const isSelected = selectedPlan === plan.id;
            const IconComponent = plan.icon;

            return (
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

                <CardHeader className="text-center">
                  <div className={`mx-auto w-12 h-12 rounded-full ${plan.bgColor} flex items-center justify-center mb-4`}>
                    <IconComponent className={`h-6 w-6 ${plan.color}`} />
                  </div>
                  <CardTitle className="text-white text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-gray-400">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="text-center">
                  <div className="mb-6">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-white">
                        {getCurrencySymbol(selectedCountry)}{getPrice(plan, selectedCountry)}
                      </span>
                      <span className="text-gray-400 ml-1">/month</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{plan.jobPosts} job postings</p>
                  </div>

                  <ul className="space-y-3 mb-8 text-left">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto">
                    {plan.id === 'free' ? (
                      <Button
                        className={`w-full ${
                          isCurrentPlan 
                            ? 'bg-green-600 hover:bg-green-700' 
                            : 'bg-gray-600 hover:bg-gray-700'
                        }`}
                        onClick={() => {
                          if (isCurrentPlan) {
                            toast.info("You're already on this plan!");
                          } else {
                            handleSubscribe(plan.id);
                          }
                        }}
                        disabled={isCurrentPlan}
                      >
                        {isCurrentPlan ? 'Current Plan' : 'Get Started Free'}
                      </Button>
                    ) : selectedCountry.code === 'IN' ? (
                      <RazorpayButton
                        planId={plan.id}
                        planName={plan.name}
                        amount={getAmountInPaise(plan, selectedCountry)}
                        features={plan.features}
                        isPopular={plan.popular}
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
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features Comparison */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Why Choose Our Platform?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Fast & Efficient</h3>
              <p className="text-gray-400">Streamlined hiring process with AI-powered candidate matching</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Quality Candidates</h3>
              <p className="text-gray-400">Access to a pool of pre-screened, qualified candidates</p>
            </div>
            <div className="text-center">
              <div className="bg-green-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Analytics & Insights</h3>
              <p className="text-gray-400">Comprehensive analytics to optimize your hiring strategy</p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-400">Yes, you can cancel your subscription at any time. No long-term contracts required.</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-400">We accept all major credit cards, UPI (for India), and other international payment methods.</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-2">Is there a money-back guarantee?</h3>
              <p className="text-gray-400">Yes, we offer a 7-day money-back guarantee on all paid plans.</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-2">Do you offer customer support?</h3>
              <p className="text-gray-400">Yes, we provide email support for all plans and priority support for paid plans.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscribe;

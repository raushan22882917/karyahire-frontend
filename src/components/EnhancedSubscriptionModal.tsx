import React, { useState, useEffect } from 'react';
import { X, MapPin, CreditCard, DollarSign, IndianRupee, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { RazorpayButton } from "./RazorpayButton";
import { InternationalPaymentButton } from "./InternationalPaymentButton";
import { supabase } from "@/integrations/supabase/client";

interface EnhancedSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Country {
  code: string;
  name: string;
  currency: 'INR' | 'USD';
  symbol: string;
  exchangeRate: number; // Rate to convert from USD
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  priceUSD: number;
  features: string[];
  popular?: boolean;
  duration: 'monthly' | 'quarterly' | 'yearly';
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

export function EnhancedSubscriptionModal({ isOpen, onClose }: EnhancedSubscriptionModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [selectedPlan, setSelectedPlan] = useState<string>('pro_monthly');
  const [showCountrySelector, setShowCountrySelector] = useState(false);

  // Get current plan details
  const currentPlan = subscriptionPlans.find(plan => plan.id === selectedPlan);
  
  // Calculate price based on country and currency
  const getPrice = (plan: SubscriptionPlan, country: Country) => {
    const basePrice = plan.priceUSD;
    if (country.currency === 'INR') {
      return Math.round(basePrice * country.exchangeRate);
    }
    return basePrice;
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

  const handlePlanSelection = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to subscribe to a plan.",
        variant: "destructive",
      });
      return;
    }

    if (!currentPlan) {
      toast({
        title: "Invalid plan",
        description: "Please select a valid subscription plan.",
        variant: "destructive",
      });
      return;
    }

    // For India, use Razorpay
    if (selectedCountry.code === 'IN') {
      // RazorpayButton will handle the payment
      return;
    }

    // For other countries, show payment options
    toast({
      title: "Payment Options",
      description: `For ${selectedCountry.name}, we accept credit cards, PayPal, and other international payment methods.`,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Choose Your Plan</h2>
              <p className="text-gray-400 mt-1">Select the perfect plan for your career goals</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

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

          {/* Duration Toggle */}
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <span className="text-white font-medium">Billing Cycle:</span>
              <div className="flex bg-gray-800 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePlanSelection('pro_monthly')}
                  className={`${
                    selectedPlan.includes('monthly') 
                      ? 'bg-orange-500 text-white' 
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Monthly
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePlanSelection('pro_quarterly')}
                  className={`${
                    selectedPlan.includes('quarterly') 
                      ? 'bg-orange-500 text-white' 
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Quarterly (Save 17%)
                </Button>
              </div>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {subscriptionPlans
              .filter(plan => plan.duration === (selectedPlan.includes('monthly') ? 'monthly' : 'quarterly'))
              .map((plan) => (
                <Card 
                  key={plan.id}
                  className={`relative border ${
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
                          {getCurrencySymbol(selectedCountry)}{getPrice(plan, selectedCountry)}
                        </span>
                        <span className="text-gray-400 ml-1">
                          /{plan.duration === 'monthly' ? 'month' : 'quarter'}
                        </span>
                      </div>
                      {plan.duration === 'quarterly' && (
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
                      {selectedCountry.code === 'IN' ? (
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

          {/* Payment Information */}
          <div className="border-t border-gray-700 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-orange-400" />
                  Payment Methods
                </h3>
                <div className="space-y-2 text-sm text-gray-300">
                  {selectedCountry.code === 'IN' ? (
                    <>
                      <p>• Credit/Debit Cards</p>
                      <p>• UPI (Google Pay, PhonePe, Paytm)</p>
                      <p>• Net Banking</p>
                      <p>• Wallets (Paytm, PhonePe)</p>
                    </>
                  ) : (
                    <>
                      <p>• Credit/Debit Cards (Visa, Mastercard, Amex)</p>
                      <p>• PayPal</p>
                      <p>• Apple Pay</p>
                      <p>• Google Pay</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-800/50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-400" />
                  What's Included
                </h3>
                <div className="space-y-2 text-sm text-gray-300">
                  <p>• 7-day money-back guarantee</p>
                  <p>• Cancel anytime</p>
                  <p>• Secure payment processing</p>
                  <p>• 24/7 customer support</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-gray-400 text-sm">
            <p>Need help choosing a plan? <a href="#" className="text-orange-400 hover:underline">Contact our sales team</a></p>
            <p className="mt-2 text-xs">All plans come with a 7-day money-back guarantee. Secure payment processing.</p>
          </div>
        </div>
      </div>
    </div>
  );
} 
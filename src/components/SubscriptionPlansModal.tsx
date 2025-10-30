import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubscriptionButton } from "./SubscriptionButton";

interface SubscriptionPlansModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubscriptionPlansModal({ isOpen, onClose }: SubscriptionPlansModalProps) {
  if (!isOpen) return null;

  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 499,
      description: 'Perfect for getting started',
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
      id: 'pro',
      name: 'Pro',
      price: 999,
      description: 'For serious job seekers',
      features: [
        'Unlimited applications',
        'Advanced AI job matching',
        'Priority email & chat support',
        'Resume builder with AI optimization',
        'Advanced job search filters',
        'Interview preparation tools'
      ],
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 1999,
      description: 'For professionals who want the best',
      features: [
        'Everything in Pro',
        'Dedicated account manager',
        '24/7 priority support',
        'Custom resume templates',
        'Personalized career coaching',
        'LinkedIn profile optimization',
        'Interview guarantee (or money back)'
      ],
      popular: false
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Upgrade Your Plan</h2>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div 
                key={plan.id}
                className={`relative rounded-xl border ${
                  plan.popular 
                    ? 'border-orange-500 ring-2 ring-orange-500/20 transform scale-105 z-10' 
                    : 'border-gray-700'
                } bg-gray-800/80 p-6 flex flex-col h-full`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
                  
                  <div className="my-6">
                    <span className="text-4xl font-bold text-white">₹{plan.price}</span>
                    <span className="text-gray-400">/month</span>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <svg className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="mt-auto">
                  <SubscriptionButton
                    planId={plan.id as 'basic' | 'pro' | 'enterprise'}
                    planName={plan.name}
                    amount={plan.price * 100} // Convert to paise
                    features={plan.features}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 text-center text-gray-400 text-sm">
            <p>Need help choosing a plan? <a href="#" className="text-orange-400 hover:underline">Contact our sales team</a></p>
            <p className="mt-2 text-xs">All plans come with a 7-day money-back guarantee. No credit card required to start.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Crown, Star, Zap, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSubscription } from '@/hooks/useSubscription';

interface SubscriptionUpgradePromptProps {
  feature: 'ai-insights' | 'schedule-interview' | 'job-posting';
  title?: string;
  description?: string;
  className?: string;
}

const featureConfig = {
  'ai-insights': {
    title: 'AI Insights & Analytics',
    description: 'Unlock powerful AI-powered candidate analysis and hiring insights',
    icon: Crown,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    requiredPlan: 'Professional'
  },
  'schedule-interview': {
    title: 'Schedule Interview Feature',
    description: 'Streamline your interview process with automated scheduling and communication',
    icon: Star,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    requiredPlan: 'Professional'
  },
  'job-posting': {
    title: 'Job Posting Limit Reached',
    description: 'You\'ve reached your monthly job posting limit. Upgrade to post more jobs.',
    icon: Zap,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    requiredPlan: 'Any Plan'
  }
};

export const SubscriptionUpgradePrompt: React.FC<SubscriptionUpgradePromptProps> = ({
  feature,
  title,
  description,
  className = ''
}) => {
  const navigate = useNavigate();
  const { currentPlan, jobPostsRemaining } = useSubscription();
  const config = featureConfig[feature];
  const IconComponent = config.icon;

  const displayTitle = title || config.title;
  const displayDescription = description || config.description;

  return (
    <div className={`flex items-center justify-center min-h-[400px] ${className}`}>
      <Card className="max-w-md w-full text-center">
        <CardHeader className="pb-4">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${config.bgColor} flex items-center justify-center`}>
            <IconComponent className={`h-8 w-8 ${config.color}`} />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Lock className="h-5 w-5 text-gray-500" />
            <Badge variant="outline" className="text-gray-600">
              {config.requiredPlan} Plan Required
            </Badge>
          </div>
          <CardTitle className="text-xl font-bold text-gray-900">
            {displayTitle}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {displayDescription}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Current Plan Status */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-2">Current Plan</div>
            <div className="font-semibold text-gray-900 capitalize">
              {currentPlan === 'starter' ? 'Starter' : currentPlan}
            </div>
            {feature === 'job-posting' && (
              <div className="text-sm text-gray-600 mt-1">
                {jobPostsRemaining} job posts remaining this month
              </div>
            )}
          </div>

          {/* Upgrade Benefits */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 text-sm">Upgrade to Professional Plan:</h4>
            <div className="space-y-2 text-left">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Crown className="h-4 w-4 text-purple-600" />
                <span>AI Insights & Analytics</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Star className="h-4 w-4 text-blue-600" />
                <span>Schedule Interview Feature</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Zap className="h-4 w-4 text-orange-600" />
                <span>20 job postings per month</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="text-green-600">✓</span>
                <span>Priority support</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              className="w-full bg-purple-600 hover:bg-purple-700"
              onClick={() => navigate('/subscribe')}
            >
              Upgrade to Professional
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/recruiter-dashboard')}
            >
              Back to Dashboard
            </Button>
          </div>

          {/* Pricing Info */}
          <div className="text-center space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Basic Plan */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="text-lg font-bold text-gray-900">Basic</div>
                <div className="text-xl font-bold text-blue-700">$1</div>
                <div className="text-xs text-gray-600 mb-2">per month</div>
                <ul className="text-xs text-gray-700 text-left list-disc ml-4 space-y-1">
                  <li>Apply to jobs manually</li>
                  <li>Basic support</li>
                </ul>
              </div>
              {/* Plus Plan */}
              <div className="border rounded-lg p-4 bg-blue-50">
                <div className="text-lg font-bold text-gray-900">Plus</div>
                <div className="text-xl font-bold text-blue-700">$2</div>
                <div className="text-xs text-gray-600 mb-2">per month</div>
                <ul className="text-xs text-gray-700 text-left list-disc ml-4 space-y-1">
                  <li>Auto-apply to jobs</li>
                  <li>10 job postings per month</li>
                  <li>Email support</li>
                </ul>
              </div>
              {/* Professional Plan */}
              <div className="border-2 border-purple-600 rounded-lg p-4 bg-purple-50">
                <div className="flex items-center justify-center gap-1">
                  <Crown className="h-5 w-5 text-purple-600" />
                  <div className="text-lg font-bold text-gray-900">Professional</div>
                </div>
                <div className="text-xl font-bold text-purple-700">$3</div>
                <div className="text-xs text-gray-600 mb-2">per month</div>
                <ul className="text-xs text-gray-700 text-left list-disc ml-4 space-y-1">
                  <li>AI Insights & Analytics</li>
                  <li>Schedule Interview Feature</li>
                  <li>20 job postings per month</li>
                  <li>Priority support</li>
                </ul>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              7-day free trial • Cancel anytime
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}; 
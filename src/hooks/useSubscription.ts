import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  plan_name: string;
  job_posts_limit: number;
  job_posts_used: number;
  price: number;
  status: 'active' | 'cancelled' | 'expired';
  start_date: string;
  end_date: string;
}

interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  currentPlan: string;
  jobPostsLimit: number;
  jobPostsUsed: number;
  jobPostsRemaining: number;
  canAccessAIInsights: boolean;
  canAccessScheduleInterview: boolean;
  canPostJobs: boolean;
  subscription: Subscription | null;
}

export const useSubscription = (): SubscriptionStatus => {
  const { user, userProfile } = useAuth();

  const { data: subscription, error } = useQuery({
    queryKey: ['subscription', user?.id],
    queryFn: async (): Promise<Subscription | null> => {
      if (!user?.id) return null;

      try {
        // Try to fetch the user's active subscription directly
        const { data: subscriptionData, error: subscriptionError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(); // Use maybeSingle() instead of single() to handle no results gracefully

        // Handle different error types
        if (subscriptionError) {
          // If it's a 406 error (Not Acceptable), it's likely an RLS or table access issue
          if (subscriptionError.code === '406' || subscriptionError.message?.includes('406')) {
            console.warn('Subscriptions table not accessible (406 error), using profile fallback:', subscriptionError.message);
            return null;
          }
          
          // If it's a permission error (42501), user doesn't have access
          if (subscriptionError.code === '42501') {
            console.warn('No permission to access subscriptions table, using profile fallback');
            return null;
          }
          
          // If it's a table not found error (42P01)
          if (subscriptionError.code === '42P01') {
            console.warn('Subscriptions table does not exist, using profile fallback');
            return null;
          }
          
          // For other errors, log but don't fail completely
          console.warn('Error fetching subscription, using profile fallback:', subscriptionError.message);
          return null;
        }

        return subscriptionData;
      } catch (error) {
        console.warn('Unexpected error in subscription query, using profile fallback:', error);
        return null;
      }
    },
    enabled: !!user?.id,
    retry: false, // Don't retry to avoid spam
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Get subscription info from user profile as fallback
  const profilePlan = userProfile?.subscription_plan || 'starter';
  const profileStatus = userProfile?.subscription_status || 'inactive';
  const jobPostsLimit = userProfile?.job_posts_limit || 5;
  const jobPostsUsed = userProfile?.job_posts_used || 0;

  // Determine current plan and status
  const currentPlan = subscription?.plan_id || profilePlan;
  const hasActiveSubscription = subscription?.status === 'active' || profileStatus === 'active';
  const finalJobPostsLimit = subscription?.job_posts_limit || jobPostsLimit;
  const finalJobPostsUsed = subscription?.job_posts_used || jobPostsUsed;

  // Feature access based on subscription plan
  const canAccessAIInsights = hasActiveSubscription && ['professional', 'enterprise'].includes(currentPlan);
  const canAccessScheduleInterview = hasActiveSubscription && ['professional', 'enterprise'].includes(currentPlan);
  const canPostJobs = finalJobPostsUsed < finalJobPostsLimit;

  return {
    hasActiveSubscription,
    currentPlan,
    jobPostsLimit: finalJobPostsLimit,
    jobPostsUsed: finalJobPostsUsed,
    jobPostsRemaining: Math.max(0, finalJobPostsLimit - finalJobPostsUsed),
    canAccessAIInsights,
    canAccessScheduleInterview,
    canPostJobs,
    subscription,
  };
};

// Helper function to check if a specific feature is available
export const useFeatureAccess = (feature: 'ai-insights' | 'schedule-interview' | 'job-posting') => {
  const subscription = useSubscription();

  switch (feature) {
    case 'ai-insights':
      return subscription.canAccessAIInsights;
    case 'schedule-interview':
      return subscription.canAccessScheduleInterview;
    case 'job-posting':
      return subscription.canPostJobs;
    default:
      return false;
  }
}; 
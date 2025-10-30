import { useState, useEffect } from 'react';
import { razorpayService } from '@/lib/razorpay';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UseRazorpayPaymentProps {
  onSuccess?: (subscriptionId: string) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

export const useRazorpayPayment = ({ onSuccess, onError, onCancel }: UseRazorpayPaymentProps = {}) => {
  const { user, userProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  useEffect(() => {
    // Load Razorpay script
    razorpayService.loadScript()
      .then(() => setIsScriptLoaded(true))
      .catch((error) => {
        console.error('Failed to load Razorpay script:', error);
        onError?.('Failed to load payment system');
      });
  }, [onError]);

  const processPayment = async (
    amount: number,
    planId: string,
    planName: string,
    jobPosts: number,
    subscriptionId: string
  ) => {
    if (!user) {
      toast.error("Please log in to proceed with payment");
      return;
    }

    if (!isScriptLoaded) {
      toast.error("Payment system is still loading. Please try again.");
      return;
    }

    setIsLoading(true);

    try {
      // Create Razorpay order
      const order = await razorpayService.createOrder(amount, 'INR', `sub_${subscriptionId}`);

      // Configure Razorpay options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'karyahire',
        description: `${planName} Subscription Plan`,
        order_id: order.id,
        prefill: {
          name: userProfile?.full_name || '',
          email: user.email || '',
        },
        notes: {
          subscription_id: subscriptionId,
          plan_id: planId,
          user_id: user.id,
        },
        theme: {
          color: '#7c3aed',
        },
        handler: async (response: any) => {
          try {
            // Verify payment
            const isVerified = await razorpayService.verifyPayment(
              response.razorpay_payment_id,
              response.razorpay_order_id,
              response.razorpay_signature
            );

            if (isVerified) {
              // Update subscription status to active
              const { error: updateError } = await supabase
                .from('subscriptions')
                .update({
                  status: 'active',
                  payment_status: 'completed',
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  payment_date: new Date().toISOString()
                })
                .eq('id', subscriptionId);

              if (updateError) throw updateError;

              // Update user profile
              const { error: profileError } = await supabase
                .from('profiles')
                .update({
                  subscription_plan: planId,
                  subscription_status: 'active',
                  job_posts_limit: jobPosts,
                  job_posts_used: 0
                })
                .eq('id', user.id);

              if (profileError) throw profileError;

              toast.success(`Payment successful! Welcome to ${planName} plan.`);
              onSuccess?.(subscriptionId);
            } else {
              toast.error("Payment verification failed. Please try again.");
              // Update subscription status to failed
              await supabase
                .from('subscriptions')
                .update({
                  status: 'failed',
                  payment_status: 'failed'
                })
                .eq('id', subscriptionId);
              onError?.('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error("Payment verification failed. Please contact support.");
            onError?.('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => {
            setIsLoading(false);
            toast.info("Payment cancelled");
            onCancel?.();
          },
        },
      };

      // Open Razorpay payment modal
      razorpayService.openPaymentModal(options);
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error("Failed to process payment. Please try again.");
      onError?.('Payment processing failed');
      setIsLoading(false);
    }
  };

  return {
    processPayment,
    isLoading,
    isScriptLoaded,
  };
}; 
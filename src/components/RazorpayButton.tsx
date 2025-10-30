import React from 'react';
import { useRazorpay, RazorpayOrderOptions } from 'react-razorpay';
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { env } from '@/config/env';
import { supabase } from '@/integrations/supabase/client';
import { PaymentErrorModal } from './PaymentErrorModal';
import { validatePaymentConfig, formatPaymentError, logPaymentError } from '@/lib/payment-utils';

// Define the Razorpay response type
interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayButtonProps {
  planId: string;
  planName: string;
  amount: number; // Amount in paise
  features: string[];
  isPopular?: boolean;
  autoApplyCount?: number;
}

export function RazorpayButton({ 
  planId, 
  planName, 
  amount, 
  features, 
  isPopular = false,
  autoApplyCount
}: RazorpayButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { Razorpay, isLoading: isRazorpayLoading, error } = useRazorpay();
  const [showErrorModal, setShowErrorModal] = React.useState(false);
  const [paymentError, setPaymentError] = React.useState<any>(null);
  
  // Debug logging and configuration validation
  React.useEffect(() => {
    console.log('Razorpay loading state:', { isRazorpayLoading, error });
    if (Razorpay) {
      console.log('Razorpay script loaded successfully');
    }
    
    // Validate payment configuration
    const config = validatePaymentConfig();
    if (!config.isConfigured) {
      console.error('Payment configuration issues:', config.errors);
      setPaymentError({
        type: 'merchant',
        title: 'Payment Configuration Error',
        message: 'Payment service is not properly configured. Please contact support.',
        code: 'CONFIG_ERROR'
      });
      setShowErrorModal(true);
    }
    
    // Log environment configuration for debugging
    if (env.NODE_ENV === 'development') {
      console.log('Payment configuration:', {
        razorpayKeyConfigured: !!env.RAZORPAY_KEY_ID,
        supabaseUrlConfigured: !!env.SUPABASE_URL,
        supabaseKeyConfigured: !!env.SUPABASE_ANON_KEY
      });
    }
  }, [isRazorpayLoading, error, Razorpay]);
  const [isLoading, setIsLoading] = React.useState(false);

  const handlePayment = async () => {
    console.log('Payment button clicked');
    console.log('Current Razorpay state:', { Razorpay, isRazorpayLoading, error });
    
    if (!Razorpay) {
      console.error('Razorpay not loaded yet');
      setPaymentError({
        type: 'merchant',
        title: 'Payment Service Unavailable',
        message: 'Payment service is not ready. Please try again.',
        code: 'RAZORPAY_NOT_LOADED'
      });
      setShowErrorModal(true);
      return;
    }
    if (!user) {
      setPaymentError({
        type: 'authentication',
        title: 'Authentication Required',
        message: 'Please sign in to subscribe to a plan.',
        code: 'USER_NOT_AUTHENTICATED'
      });
      setShowErrorModal(true);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create an order using Supabase Edge Function
      console.log('Creating order with amount:', amount, 'paise');
      
      const { data: orderData, error: orderError } = await supabase.functions.invoke('create-order', {
        body: JSON.stringify({
          amount: amount, // Amount is already in paise
          currency: 'INR',
          planId: planId,
          planName: planName,
          userId: user.id,
          features: features,
          autoApplyCount: autoApplyCount || 0
        })
      });
      
      console.log('Order creation response:', { orderData, orderError });

      if (orderError) {
        console.error('Order creation error:', orderError);
        throw new Error(orderError.message || 'Failed to create order');
      }

      // 2. Open Razorpay payment modal
      if (!env.RAZORPAY_KEY_ID) {
        throw new Error('Razorpay key ID is not configured');
      }
      
      if (!orderData?.id) {
        throw new Error('Invalid order data received from server');
      }
      
      console.log('Opening Razorpay checkout with order ID:', orderData.id);
      
      const options: RazorpayOrderOptions = {
        key: env.RAZORPAY_KEY_ID,
        amount: amount,
        currency: 'INR',
        name: 'karyahire',
        description: `${planName} Subscription`,
        order_id: orderData.id,
        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email || '',
          contact: user.phone || ''
        },
        theme: {
          color: '#F97316' // Orange color to match your theme
        },
        handler: async function (response: RazorpayResponse) {
          try {
            // 3. Verify payment using Supabase Edge Function
            const { data: verificationData, error: verificationError } = await supabase.functions.invoke('verify-payment', {
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId: planId,
                userId: user.id
              })
            });

            if (verificationError) {
              console.error('Payment verification error:', verificationError);
              throw new Error(verificationError.message || 'Payment verification failed');
            }

            if (verificationData.verified) {
              const successMessage = autoApplyCount 
                ? `Payment successful! You now have ${autoApplyCount} auto-apply attempts available.`
                : `Subscription Successful! You have successfully subscribed to the ${planName} plan. Your features are now active!`;
              
              toast({
                title: "Payment Successful!",
                description: successMessage,
              });
              
              // Refresh the page or update the UI as needed
              window.location.reload();
            } else {
              throw new Error(verificationData.error || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            setPaymentError({
              type: 'merchant',
              title: 'Payment Verification Failed',
              message: 'There was an issue verifying your payment. Please contact support.',
              code: 'VERIFICATION_FAILED'
            });
            setShowErrorModal(true);
          }
        },
        modal: {
          ondismiss: function() {
            toast({
              title: "Payment Cancelled",
              description: "You have cancelled the payment process.",
              variant: "default",
            });
          }
        }
      };

      const rzp = new Razorpay(options);
      rzp.open();
      
    } catch (error) {
      logPaymentError(error, 'Razorpay Payment');
      const formattedError = formatPaymentError(error);
      setPaymentError(formattedError);
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (error) {
    return (
      <>
        <Button disabled className="w-full bg-red-500 hover:bg-red-600 text-white">
          Error loading payment
        </Button>
        <PaymentErrorModal
          isOpen={showErrorModal}
          onClose={() => setShowErrorModal(false)}
          error={{
            type: 'merchant',
            title: 'Payment Service Error',
            message: 'Unable to load payment service. Please refresh the page and try again.',
            code: 'RAZORPAY_LOAD_ERROR'
          }}
          onRetry={() => window.location.reload()}
        />
      </>
    );
  }

  return (
    <>
      <Button
        onClick={handlePayment}
        disabled={isLoading || isRazorpayLoading}
        className={`w-full mt-4 bg-gradient-to-r ${
          isPopular 
            ? 'from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600' 
            : 'bg-orange-600 hover:bg-orange-700'
        } text-white font-medium rounded-lg text-sm px-5 py-2.5 text-center`}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Zap className="mr-2 h-4 w-4" />
            {isPopular ? 'Get Started' : 'Choose Plan'}
          </>
        )}
      </Button>
      
      <PaymentErrorModal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        error={paymentError}
        onRetry={handlePayment}
      />
    </>
  );
}

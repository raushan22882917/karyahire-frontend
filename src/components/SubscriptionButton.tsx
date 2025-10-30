import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import { razorpayService } from '@/lib/razorpay';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SubscriptionButtonProps {
  planId: 'basic' | 'pro' | 'enterprise';
  planName: string;
  amount: number; // Amount in paise (e.g., 1000 for ₹10)
  features: string[];
  isPopular?: boolean;
}

export function SubscriptionButton({ 
  planId, 
  planName, 
  amount, 
  features, 
  isPopular = false 
}: SubscriptionButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscription = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to subscribe to a plan.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // 1. Create an order on your server
      const orderResponse = await fetch('/api/subscription/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          planId: planId,
          planName: planName,
          userId: user.id,
          features: features
        })
      });

      if (!orderResponse.ok) {
        throw new Error('Failed to create order');
      }

      const orderData = await orderResponse.json();

      // 2. Load Razorpay script if not already loaded
      await razorpayService.loadScript();

      // 3. Open Razorpay payment modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount,
        currency: 'INR',
        name: 'Easy Hello Bot',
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
        handler: async function (response: any) {
          try {
            // 4. Verify payment on your server
            const verificationResponse = await fetch('/api/subscription/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId: planId,
                userId: user.id
              })
            });

            const verificationData = await verificationResponse.json();

            if (verificationData.success) {
              toast({
                title: "Subscription Successful!",
                description: `You have successfully subscribed to the ${planName} plan.`,
              });
              
              // Refresh the page or update the UI as needed
              window.location.reload();
            } else {
              throw new Error(verificationData.error || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast({
              title: "Payment Verification Failed",
              description: "There was an issue verifying your payment. Please contact support.",
              variant: "destructive",
            });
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

      // 5. Open Razorpay payment modal
      const rzp = new window.Razorpay(options);
      rzp.open();
      
    } catch (error) {
      console.error('Subscription error:', error);
      toast({
        title: "Subscription Failed",
        description: "There was an error processing your subscription. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleSubscription}
      disabled={isLoading}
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
  );
}

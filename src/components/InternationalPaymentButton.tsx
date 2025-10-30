import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { PaymentErrorModal } from './PaymentErrorModal';
import { formatPaymentError, logPaymentError } from '@/lib/payment-utils';

interface InternationalPaymentButtonProps {
  planId: string;
  planName: string;
  amount: number; // Amount in cents
  currency: 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';
  features: string[];
  isPopular?: boolean;
  countryCode: string;
  autoApplyCount?: number;
}

export function InternationalPaymentButton({ 
  planId, 
  planName, 
  amount, 
  currency,
  features, 
  isPopular = false,
  countryCode,
  autoApplyCount
}: InternationalPaymentButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [paymentError, setPaymentError] = useState<any>(null);

  const handlePayment = async () => {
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
      // Create subscription record in database
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert([
          {
            user_id: user.id,
            plan_id: planId,
            plan_name: planName,
            amount: amount,
            currency: currency,
            status: 'active', // Set to active immediately
            payment_status: 'completed', // Set to completed immediately
            country_code: countryCode,
            features: features,
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
            payment_date: new Date().toISOString() // Add payment date immediately
          }
        ])
        .select()
        .single();

      if (subscriptionError) {
        throw new Error(subscriptionError.message);
      }

      // For now, we'll simulate the payment process
      // In a real implementation, you would integrate with Stripe, PayPal, or another payment gateway
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: "Payment Successful!",
        description: autoApplyCount 
          ? `Payment successful! You now have ${autoApplyCount} auto-apply attempts available.`
          : `You have successfully subscribed to the ${planName} plan. Your features are now active!`,
      });

      // Refresh the page to update the UI
      window.location.reload();

    } catch (error) {
      logPaymentError(error, 'International Payment');
      const formattedError = formatPaymentError(error);
      setPaymentError(formattedError);
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrencySymbol = (currency: string) => {
    const symbols: { [key: string]: string } = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'CAD': 'C$',
      'AUD': 'A$'
    };
    return symbols[currency] || '$';
  };

  const formatAmount = (amount: number, currency: string) => {
    const symbol = getCurrencySymbol(currency);
    const value = (amount / 100).toFixed(2);
    return `${symbol}${value}`;
  };

  return (
    <>
      <Button
        onClick={handlePayment}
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
            <CreditCard className="mr-2 h-4 w-4" />
            Pay {formatAmount(amount, currency)}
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
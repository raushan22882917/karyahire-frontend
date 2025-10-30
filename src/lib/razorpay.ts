import { env } from '@/config/env';
import { supabase } from '@/integrations/supabase/client';

// Razorpay types
declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: {
    [key: string]: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface CreateOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  notes: any[];
  created_at: number;
}

export class RazorpayService {
  private static instance: RazorpayService;
  private isLoaded = false;

  private constructor() {}

  public static getInstance(): RazorpayService {
    if (!RazorpayService.instance) {
      RazorpayService.instance = new RazorpayService();
    }
    return RazorpayService.instance;
  }

  public async loadScript(): Promise<void> {
    if (this.isLoaded) return;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        this.isLoaded = true;
        resolve();
      };
      script.onerror = () => {
        reject(new Error('Failed to load Razorpay script'));
      };
      document.head.appendChild(script);
    });
  }

  public async createOrder(amount: number, currency: string = 'INR', receipt?: string): Promise<CreateOrderResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('create-order', {
        body: {
          amount: amount * 100, // Convert to paise
          currency,
          receipt: receipt || `receipt_${Date.now()}`,
        },
      });

      if (error) {
        throw new Error(`Failed to create order: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error creating Razorpay order:', error);
      throw error;
    }
  }

  public async verifyPayment(paymentId: string, orderId: string, signature: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          payment_id: paymentId,
          order_id: orderId,
          signature,
        },
      });

      if (error) {
        throw new Error(`Payment verification failed: ${error.message}`);
      }

      return data.verified;
    } catch (error) {
      console.error('Error verifying payment:', error);
      return false;
    }
  }

  public openPaymentModal(options: RazorpayOptions): void {
    if (!window.Razorpay) {
      throw new Error('Razorpay script not loaded');
    }

    const rzp = new window.Razorpay(options);
    rzp.open();
  }
}

export const razorpayService = RazorpayService.getInstance(); 
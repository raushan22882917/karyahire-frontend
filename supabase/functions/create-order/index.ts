import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Define Razorpay types
interface RazorpayConfig {
  key_id: string;
  key_secret: string;
}

interface RazorpayOrderParams {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
  payment_capture?: 0 | 1;
}

class RazorpayError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = 'RazorpayError';
  }
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

// Razorpay client class
class Razorpay {
  private keyId: string;
  private keySecret: string;
  private baseUrl = 'https://api.razorpay.com/v1';

  constructor(config: RazorpayConfig) {
    this.keyId = config.key_id;
    this.keySecret = config.key_secret;
  }

  private getAuthHeader(): string {
    const credentials = btoa(`${this.keyId}:${this.keySecret}`);
    return `Basic ${credentials}`;
  }

  public orders = {
    create: async (params: RazorpayOrderParams): Promise<any> => {
      const response = await fetch(`${this.baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'Authorization': this.getAuthHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: params.amount,
          currency: params.currency || 'INR',
          receipt: params.receipt,
          notes: params.notes,
          payment_capture: params.payment_capture ?? 1,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new RazorpayError(
          error.error?.description || 'Failed to create Razorpay order',
          response.status
        );
      }

      return response.json();
    },
  };
}

// Main request handler
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY');
    const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID');
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');

    // Validate environment variables
    if (!supabaseUrl || !supabaseKey) {
      throw new RazorpayError('Server configuration error', 500);
    }

    if (!razorpayKeyId || !razorpayKeySecret) {
      throw new RazorpayError('Payment processor configuration error', 500);
    }

    // Initialize Supabase client
    const supabaseClient = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: { Authorization: req.headers.get('Authorization') || '' },
      },
    });

    // Get user from auth
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new RazorpayError('Authentication required', 401);
    }

    // Parse request body
    let requestData;
    try {
      requestData = await req.json();
    } catch (e) {
      throw new RazorpayError('Invalid request body', 400);
    }

    const { amount, currency = 'INR', planId, planName, features } = requestData;

    // Validate request
    if (!amount || isNaN(amount) || amount <= 0) {
      throw new RazorpayError('Invalid amount', 400);
    }

    if (!planId || !planName) {
      throw new RazorpayError('Plan information is required', 400);
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(amount), // Amount is already in paise from client
      currency: currency,
      receipt: `order_${Date.now()}_${user.id.substring(0, 8)}`,
      notes: {
        user_id: user.id,
        plan_id: planId,
        plan_name: planName,
        features: JSON.stringify(features || []),
      },
      payment_capture: 1,
    });

    // Return success response
    return new Response(
      JSON.stringify({
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
      }),
      {
        headers: corsHeaders,
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in create-order function:', error);
    
    const statusCode = error instanceof RazorpayError ? error.statusCode : 500;
    const errorMessage = error.message || 'Internal server error';
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        statusCode: statusCode,
        ...(error.response ? { details: error.response } : {})
      }),
      {
        headers: corsHeaders,
        status: statusCode,
      }
    );
  }
}); 
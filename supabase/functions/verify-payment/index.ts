import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get user from auth
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    const { payment_id, order_id, signature } = await req.json();

    if (!payment_id || !order_id || !signature) {
      throw new Error('Missing required payment parameters');
    }

    // Verify signature
    const text = `${order_id}|${payment_id}`;
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
    
    // Create HMAC SHA256
    const encoder = new TextEncoder();
    const key = encoder.encode(keySecret);
    const data = encoder.encode(text);
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signatureBytes = await crypto.subtle.sign('HMAC', cryptoKey, data);
    const expectedSignature = btoa(String.fromCharCode(...new Uint8Array(signatureBytes)));

    const isVerified = signature === expectedSignature;

    if (isVerified) {
      // Update subscription status in database to active immediately
      const { error: updateError } = await supabaseClient
        .from('subscriptions')
        .update({
          status: 'active', // Set to active immediately
          payment_status: 'completed',
          razorpay_payment_id: payment_id,
          razorpay_order_id: order_id,
          razorpay_signature: signature,
          payment_date: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .eq('status', 'pending');

      if (updateError) {
        console.error('Error updating subscription:', updateError);
      }
    }

    return new Response(
      JSON.stringify({ verified: isVerified }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error verifying payment:', error);
    return new Response(
      JSON.stringify({ error: error.message, verified: false }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
}); 
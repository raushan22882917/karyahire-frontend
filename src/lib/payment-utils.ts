import { env } from '@/config/env';

export interface PaymentConfig {
  isConfigured: boolean;
  missingKeys: string[];
  errors: string[];
}

export function validatePaymentConfig(): PaymentConfig {
  const missingKeys: string[] = [];
  const errors: string[] = [];

  // Check Razorpay configuration
  if (!env.RAZORPAY_KEY_ID) {
    missingKeys.push('RAZORPAY_KEY_ID');
    errors.push('Razorpay Key ID is not configured');
  }

  if (!env.RAZORPAY_KEY_SECRET) {
    missingKeys.push('RAZORPAY_KEY_SECRET');
    errors.push('Razorpay Key Secret is not configured');
  }

  // Check Supabase configuration
  if (!env.SUPABASE_URL) {
    missingKeys.push('SUPABASE_URL');
    errors.push('Supabase URL is not configured');
  }

  if (!env.SUPABASE_ANON_KEY) {
    missingKeys.push('SUPABASE_ANON_KEY');
    errors.push('Supabase Anonymous Key is not configured');
  }

  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
    errors
  };
}

export function getPaymentErrorType(error: any): 'merchant' | 'network' | 'authentication' | 'validation' | 'unknown' {
  const message = error?.message?.toLowerCase() || '';
  const code = error?.code?.toLowerCase() || '';

  if (message.includes('key') || message.includes('configuration') || message.includes('merchant')) {
    return 'merchant';
  }
  
  if (message.includes('network') || message.includes('connection') || message.includes('timeout')) {
    return 'network';
  }
  
  if (message.includes('auth') || message.includes('authentication') || message.includes('unauthorized')) {
    return 'authentication';
  }
  
  if (message.includes('validation') || message.includes('invalid') || message.includes('format')) {
    return 'validation';
  }
  
  return 'unknown';
}

export function formatPaymentError(error: any) {
  const type = getPaymentErrorType(error);
  const message = error?.message || 'An unknown error occurred';
  
  let title = 'Payment Failed';
  let description = message;
  
  switch (type) {
    case 'merchant':
      title = 'Merchant Configuration Error';
      description = 'This payment has failed due to an issue with the merchant configuration. Please contact our support team for assistance.';
      break;
    case 'network':
      title = 'Network Connection Error';
      description = 'Unable to connect to the payment processor. Please check your internet connection and try again.';
      break;
    case 'authentication':
      title = 'Authentication Error';
      description = 'Your payment session has expired. Please refresh the page and try again.';
      break;
    case 'validation':
      title = 'Payment Validation Error';
      description = 'The payment details could not be validated. Please check your information and try again.';
      break;
    default:
      title = 'Payment Error';
      description = message;
  }
  
  return {
    type,
    title,
    message: description,
    code: error?.code || 'UNKNOWN_ERROR'
  };
}

export function logPaymentError(error: any, context: string = 'Payment') {
  console.group(`${context} Error`);
  console.error('Error:', error);
  console.error('Message:', error?.message);
  console.error('Code:', error?.code);
  console.error('Stack:', error?.stack);
  console.error('Context:', context);
  console.error('Timestamp:', new Date().toISOString());
  console.groupEnd();
} 
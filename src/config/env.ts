export const env = {
  // API Keys
  GROQ_API_KEY: import.meta.env.VITE_GROQ_API_KEY || '',
  GROQ_API_URL: 'https://api.groq.com/openai/v1/chat/completions',
  OPENAI_API_KEY: import.meta.env.VITE_OPENAI_API_KEY || '',
  OPENAI_API_URL: import.meta.env.VITE_OPENAI_API_URL || 'https://api.openai.com/v1',
  
  // Razorpay Configuration
  RAZORPAY_KEY_ID: import.meta.env.VITE_RAZORPAY_KEY_ID || import.meta.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: import.meta.env.VITE_RAZORPAY_KEY_SECRET || import.meta.env.RAZORPAY_KEY_SECRET || '',
  
  // Supabase Configuration
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  SUPABASE_SERVICE_ROLE_KEY: import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || '',
  
  // App Configuration
  NODE_ENV: import.meta.env.MODE || 'development',
  IS_DEVELOPMENT: import.meta.env.DEV || false,
  IS_PRODUCTION: import.meta.env.PROD || false,
} as const;

// Type for environment variables
type EnvKey = keyof typeof env;

// Validate environment variables
const requiredEnvVars: EnvKey[] = [
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'OPENAI_API_KEY',
];

// Check for missing required environment variables
const missingEnvVars = requiredEnvVars.filter(key => {
  return !env[key];
});

if (missingEnvVars.length > 0) {
  console.warn('Missing required environment variables:', missingEnvVars.join(', '));
  
  // In development, log the current environment for debugging
  if (env.NODE_ENV === 'development') {
    console.log('Current environment variables:', Object.entries(env).reduce((acc, [key, value]) => {
      // Mask sensitive values
      if (key.includes('KEY') || key.includes('SECRET') || key.includes('PASSWORD')) {
        acc[key] = value ? '***' : '(empty)';
      } else {
        acc[key] = value || '(empty)';
      }
      return acc;
    }, {} as Record<string, string | boolean>));
  }
}
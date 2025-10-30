import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle, Info } from "lucide-react";
import { validatePaymentConfig } from '@/lib/payment-utils';
import { env } from '@/config/env';

interface PaymentDebugPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentDebugPanel({ isOpen, onClose }: PaymentDebugPanelProps) {
  const config = validatePaymentConfig();
  
  const getStatusIcon = (isValid: boolean) => {
    return isValid ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getStatusBadge = (isValid: boolean) => {
    return isValid ? (
      <Badge className="bg-green-100 text-green-800">Configured</Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800">Missing</Badge>
    );
  };

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center ${isOpen ? 'block' : 'hidden'}`}>
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-500" />
            Payment Configuration Debug
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Environment Variables</h3>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {getStatusIcon(!!env.RAZORPAY_KEY_ID)}
                  <span className="font-medium">RAZORPAY_KEY_ID</span>
                </div>
                {getStatusBadge(!!env.RAZORPAY_KEY_ID)}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {getStatusIcon(!!env.RAZORPAY_KEY_SECRET)}
                  <span className="font-medium">RAZORPAY_KEY_SECRET</span>
                </div>
                {getStatusBadge(!!env.RAZORPAY_KEY_SECRET)}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {getStatusIcon(!!env.SUPABASE_URL)}
                  <span className="font-medium">SUPABASE_URL</span>
                </div>
                {getStatusBadge(!!env.SUPABASE_URL)}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {getStatusIcon(!!env.SUPABASE_ANON_KEY)}
                  <span className="font-medium">SUPABASE_ANON_KEY</span>
                </div>
                {getStatusBadge(!!env.SUPABASE_ANON_KEY)}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Configuration Status</h3>
            
            <div className={`p-3 rounded-lg ${
              config.isConfigured 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                {config.isConfigured ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                )}
                <span className="font-medium">
                  {config.isConfigured ? 'All configurations are valid' : 'Configuration issues found'}
                </span>
              </div>
              
              {!config.isConfigured && (
                <div className="space-y-1">
                  <p className="text-sm text-red-700 font-medium">Missing configurations:</p>
                  <ul className="text-sm text-red-600 list-disc list-inside">
                    {config.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Environment Info</h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Environment:</span>
                <span className="font-medium">{env.NODE_ENV}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Development Mode:</span>
                <span className="font-medium">{env.IS_DEVELOPMENT ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Production Mode:</span>
                <span className="font-medium">{env.IS_PRODUCTION ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex gap-3">
              <Button onClick={onClose} className="flex-1">
                Close
              </Button>
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline" 
                className="flex-1"
              >
                Refresh Page
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
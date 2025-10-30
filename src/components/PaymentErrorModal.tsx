import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Mail, Phone } from "lucide-react";

interface PaymentErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  error?: {
    title?: string;
    message?: string;
    code?: string;
    type?: 'merchant' | 'network' | 'authentication' | 'validation' | 'unknown';
  };
  onRetry?: () => void;
}

export function PaymentErrorModal({ 
  isOpen, 
  onClose, 
  error, 
  onRetry 
}: PaymentErrorModalProps) {
  const getErrorDetails = () => {
    if (!error) {
      return {
        title: "Something went wrong",
        message: "An unexpected error occurred during payment processing. Please try again or contact support if the issue persists.",
        icon: "❌"
      };
    }

    switch (error.type) {
      case 'merchant':
        return {
          title: "Merchant Configuration Error",
          message: "This payment has failed due to an issue with the merchant configuration. Please contact our support team for assistance.",
          icon: "🏪"
        };
      case 'network':
        return {
          title: "Network Connection Error",
          message: "Unable to connect to the payment processor. Please check your internet connection and try again.",
          icon: "🌐"
        };
      case 'authentication':
        return {
          title: "Authentication Error",
          message: "Your payment session has expired. Please refresh the page and try again.",
          icon: "🔐"
        };
      case 'validation':
        return {
          title: "Payment Validation Error",
          message: "The payment details could not be validated. Please check your information and try again.",
          icon: "⚠️"
        };
      default:
        return {
          title: error.title || "Payment Failed",
          message: error.message || "There was an error processing your payment. Please try again or contact support.",
          icon: "❌"
        };
    }
  };

  const errorDetails = getErrorDetails();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    }
    onClose();
  };

  const handleContactSupport = () => {
    // Open email client with support details
    const subject = encodeURIComponent(`Payment Error - ${errorDetails.title}`);
    const body = encodeURIComponent(`
Hi Support Team,

I encountered a payment error with the following details:
- Error: ${errorDetails.title}
- Message: ${errorDetails.message}
- Error Code: ${error?.code || 'N/A'}
- Timestamp: ${new Date().toISOString()}

Please help me resolve this issue.

Best regards,
[Your Name]
    `);
    
    window.open(`mailto:support@karyahire.com?subject=${subject}&body=${body}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-white border-gray-200">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="text-4xl mb-2">{errorDetails.icon}</div>
          </div>
          <DialogTitle className="text-xl font-bold text-center text-gray-900">
            Uh! oh!
          </DialogTitle>
        </DialogHeader>

        <div className="text-center space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {errorDetails.title}
          </h3>
          
          <p className="text-gray-600 text-sm leading-relaxed">
            {errorDetails.message}
          </p>

          {error?.code && (
            <div className="bg-gray-100 rounded-lg p-3">
              <p className="text-xs text-gray-500">
                Error Code: <span className="font-mono">{error.code}</span>
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-4">
            {onRetry && (
              <Button
                onClick={handleRetry}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}
            
            <Button
              onClick={handleContactSupport}
              variant="outline"
              className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <Mail className="mr-2 h-4 w-4" />
              Contact Support
            </Button>

            <Button
              onClick={onClose}
              variant="ghost"
              className="w-full text-gray-500 hover:text-gray-700"
            >
              Close
            </Button>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Need immediate help? Call us at{" "}
              <a href="tel:+1234567890" className="text-orange-600 hover:text-orange-700 font-medium">
                +1 (234) 567-890
              </a>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 
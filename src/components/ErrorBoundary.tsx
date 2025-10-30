import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: any[];
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

// Navigation component that can be used within the error boundary
const ErrorNavigation = () => {
  const navigate = useNavigate();
  
  return (
    <div className="flex gap-2">
      <Button 
        variant="outline" 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Go Back
      </Button>
      <Button 
        onClick={() => navigate('/')}
        className="flex items-center gap-2"
      >
        <Home className="w-4 h-4" />
        Go Home
      </Button>
    </div>
  );
};

// Default error fallback UI
const DefaultErrorFallback = ({ error, errorInfo, resetError }: { 
  error: Error; 
  errorInfo: ErrorInfo; 
  resetError: () => void;
}) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <CardTitle className="text-2xl text-red-600">Something went wrong</CardTitle>
        <CardDescription>
          An unexpected error occurred. Our team has been notified.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-100 p-4 rounded-lg">
            <h4 className="font-semibold mb-2 text-gray-800">Error Details (Development):</h4>
            <details className="text-sm text-gray-600">
              <summary className="cursor-pointer hover:text-gray-800">Click to expand</summary>
              <div className="mt-2 space-y-2">
                <div>
                  <strong>Error:</strong> {error.toString()}
                </div>
                <div>
                  <strong>Stack Trace:</strong>
                  <pre className="mt-1 p-2 bg-gray-200 rounded text-xs overflow-auto">
                    {error.stack}
                  </pre>
                </div>
                <div>
                  <strong>Component Stack:</strong>
                  <pre className="mt-1 p-2 bg-gray-200 rounded text-xs overflow-auto">
                    {errorInfo.componentStack}
                  </pre>
                </div>
              </div>
            </details>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button 
            onClick={resetError}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
          <ErrorNavigation />
        </div>
      </CardContent>
    </Card>
  </div>
);

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error Boundary caught an error:', error, errorInfo);
    }

    // Update state with error details
    this.setState({
      error,
      errorInfo
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log to external error reporting service in production
    if (process.env.NODE_ENV === 'production') {
      // Example: log to Sentry, LogRocket, etc.
      // logErrorToService(error, errorInfo);
    }
  }

  componentDidUpdate(prevProps: Props) {
    // Reset error state when resetKeys change
    if (this.state.hasError && this.props.resetKeys) {
      const hasResetKeysChanged = this.props.resetKeys.some(
        (key, index) => prevProps.resetKeys?.[index] !== key
      );
      
      if (hasResetKeysChanged) {
        this.setState({
          hasError: false,
          error: null,
          errorInfo: null
        });
      }
    }
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error fallback UI
      return (
        <DefaultErrorFallback
          error={this.state.error!}
          errorInfo={this.state.errorInfo!}
          resetError={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}

// Hook for functional components to use error boundaries
export const useErrorHandler = () => {
  const handleError = (error: Error, errorInfo?: ErrorInfo) => {
    // Log error
    console.error('Error caught by useErrorHandler:', error, errorInfo);
    
    // You can also send to error reporting service here
    // logErrorToService(error, errorInfo);
  };

  return { handleError };
};

// Higher-order component for wrapping components with error boundaries
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

// Specialized error boundaries for different use cases
export class RouteErrorBoundary extends ErrorBoundary {
  constructor(props: Props) {
    super({
      ...props,
      onError: (error, errorInfo) => {
        // Route-specific error handling
        console.error('Route error:', error, errorInfo);
        props.onError?.(error, errorInfo);
      }
    });
  }
}

export class FormErrorBoundary extends ErrorBoundary {
  constructor(props: Props) {
    super({
      ...props,
      onError: (error, errorInfo) => {
        // Form-specific error handling
        console.error('Form error:', error, errorInfo);
        props.onError?.(error, errorInfo);
      }
    });
  }
}

export default ErrorBoundary;

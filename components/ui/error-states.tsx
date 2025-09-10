import React from 'react';
import { AlertTriangle, RefreshCw, Home, ArrowLeft, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  showDetails?: boolean;
  error?: Error;
}

// Generic error state component
export const ErrorState = ({ 
  title = "Something went wrong",
  message = "We encountered an unexpected error. Please try again.",
  onRetry,
  onGoHome,
  onGoBack,
  showDetails = false,
  error
}: ErrorStateProps) => (
  <Card className="max-w-md mx-auto">
    <CardHeader className="text-center">
      <div className="mx-auto mb-4 text-destructive">
        <AlertTriangle size={48} />
      </div>
      <CardTitle className="text-destructive">{title}</CardTitle>
    </CardHeader>
    <CardContent className="text-center space-y-4">
      <p className="text-muted-foreground">{message}</p>
      
      {showDetails && error && (
        <details className="text-left">
          <summary className="cursor-pointer text-sm font-medium">Error Details</summary>
          <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto">
            {error.stack || error.message}
          </pre>
        </details>
      )}
      
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        {onRetry && (
          <Button onClick={onRetry} className="flex items-center gap-2">
            <RefreshCw size={16} />
            Try Again
          </Button>
        )}
        {onGoBack && (
          <Button variant="outline" onClick={onGoBack} className="flex items-center gap-2">
            <ArrowLeft size={16} />
            Go Back
          </Button>
        )}
        {onGoHome && (
          <Button variant="outline" onClick={onGoHome} className="flex items-center gap-2">
            <Home size={16} />
            Go Home
          </Button>
        )}
      </div>
    </CardContent>
  </Card>
);

// Network error state
export const NetworkError = ({ onRetry }: { onRetry?: () => void }) => (
  <ErrorState
    title="Network Error"
    message="Unable to connect to the server. Please check your internet connection and try again."
    onRetry={onRetry}
  />
);

// Not found error state
export const NotFoundError = ({ onGoHome, onGoBack }: { onGoHome?: () => void; onGoBack?: () => void }) => (
  <ErrorState
    title="Page Not Found"
    message="The page you're looking for doesn't exist or has been moved."
    onGoHome={onGoHome}
    onGoBack={onGoBack}
  />
);

// Permission denied error state
export const PermissionError = ({ onGoHome }: { onGoHome?: () => void }) => (
  <ErrorState
    title="Access Denied"
    message="You don't have permission to access this resource."
    onGoHome={onGoHome}
  />
);

// Loading error with retry
export const LoadingError = ({ onRetry, resource = "data" }: { onRetry?: () => void; resource?: string }) => (
  <ErrorState
    title="Loading Failed"
    message={`Failed to load ${resource}. This might be a temporary issue.`}
    onRetry={onRetry}
  />
);

// Offline state
export const OfflineState = () => (
  <Card className="max-w-md mx-auto">
    <CardHeader className="text-center">
      <div className="mx-auto mb-4 text-warning">
        <WifiOff size={48} />
      </div>
      <CardTitle>You're Offline</CardTitle>
    </CardHeader>
    <CardContent className="text-center">
      <p className="text-muted-foreground">
        Please check your internet connection and try again.
      </p>
    </CardContent>
  </Card>
);

// Empty state component
export const EmptyState = ({ 
  title,
  message,
  action,
  icon: Icon = AlertTriangle
}: {
  title: string;
  message: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ size?: string | number }>;
}) => (
  <div className="text-center py-12">
    <div className="mx-auto mb-4 text-muted-foreground">
      <Icon size={48} />
    </div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground mb-4">{message}</p>
    {action}
  </div>
);

// Hook for handling errors with retry logic
export const useErrorRetry = (maxRetries = 3) => {
  const [retryCount, setRetryCount] = React.useState(0);
  const [isRetrying, setIsRetrying] = React.useState(false);

  const retry = async (fn: () => Promise<void>) => {
    if (retryCount >= maxRetries) return;
    
    setIsRetrying(true);
    try {
      await fn();
      setRetryCount(0); // Reset on success
    } catch (error) {
      setRetryCount(prev => prev + 1);
      throw error;
    } finally {
      setIsRetrying(false);
    }
  };

  const reset = () => {
    setRetryCount(0);
    setIsRetrying(false);
  };

  return {
    retry,
    retryCount,
    isRetrying,
    canRetry: retryCount < maxRetries,
    reset
  };
};
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface ErrorLogData {
  message: string;
  stack?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  additionalInfo?: Record<string, any>;
}

export const useErrorLogging = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const logError = useCallback(async (errorData: ErrorLogData) => {
    try {
      const { data, error } = await supabase.rpc('log_error', {
        p_error_message: errorData.message,
        p_error_stack: errorData.stack || null,
        p_error_info: {
          ...errorData.additionalInfo,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
        },
        p_url: window.location.href,
        p_user_agent: navigator.userAgent,
        p_severity: errorData.severity || 'medium',
      });

      if (error) {
        console.error('Failed to log error:', error);
        return null;
      }

      console.log('Error logged successfully:', data);
      return data;
    } catch (err) {
      console.error('Error logging failed:', err);
      return null;
    }
  }, []);

  const logAndToast = useCallback(async (errorData: ErrorLogData, showToast = true) => {
    const logId = await logError(errorData);
    
    if (showToast) {
      toast({
        title: "Error Occurred",
        description: errorData.message,
        variant: "destructive",
      });
    }
    
    return logId;
  }, [logError, toast]);

  const logNetworkError = useCallback(async (
    url: string, 
    status: number, 
    statusText: string,
    response?: any
  ) => {
    return logError({
      message: `Network Error: ${status} ${statusText}`,
      severity: status >= 500 ? 'high' : 'medium',
      additionalInfo: {
        url,
        status,
        statusText,
        response: response ? JSON.stringify(response).substring(0, 1000) : null,
        type: 'network_error',
      },
    });
  }, [logError]);

  const logJavaScriptError = useCallback(async (
    error: Error,
    context?: string
  ) => {
    return logError({
      message: error.message,
      stack: error.stack,
      severity: 'high',
      additionalInfo: {
        context,
        type: 'javascript_error',
      },
    });
  }, [logError]);

  const logUserAction = useCallback(async (
    action: string,
    details?: Record<string, any>
  ) => {
    return logError({
      message: `User Action: ${action}`,
      severity: 'low',
      additionalInfo: {
        ...details,
        type: 'user_action',
        action,
      },
    });
  }, [logError]);

  return {
    logError,
    logAndToast,
    logNetworkError,
    logJavaScriptError,
    logUserAction,
  };
};
import { supabase } from '@/integrations/supabase/client';

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', async (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  try {
    await supabase.rpc('log_error', {
      p_error_message: `Unhandled Promise Rejection: ${event.reason?.message || event.reason}`,
      p_error_stack: event.reason?.stack || null,
      p_error_info: {
        type: 'unhandled_promise_rejection',
        timestamp: new Date().toISOString(),
      },
      p_url: window.location.href,
      p_user_agent: navigator.userAgent,
      p_severity: 'high',
    });
  } catch (logError) {
    console.error('Failed to log unhandled rejection:', logError);
  }
});

// Global error handler for JavaScript errors
window.addEventListener('error', async (event) => {
  console.error('Global JavaScript error:', event.error);
  
  try {
    await supabase.rpc('log_error', {
      p_error_message: event.error?.message || 'Unknown JavaScript error',
      p_error_stack: event.error?.stack || null,
      p_error_info: {
        type: 'javascript_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        timestamp: new Date().toISOString(),
      },
      p_url: window.location.href,
      p_user_agent: navigator.userAgent,
      p_severity: 'high',
    });
  } catch (logError) {
    console.error('Failed to log JavaScript error:', logError);
  }
});

// Enhanced fetch wrapper with error logging
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  try {
    const response = await originalFetch(...args);
    
    // Log failed HTTP requests
    if (!response.ok && response.status >= 400) {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] instanceof Request ? args[0].url : args[0].toString());
      
      try {
        const errorText = await response.clone().text();
        await supabase.rpc('log_error', {
          p_error_message: `HTTP Error: ${response.status} ${response.statusText}`,
          p_error_info: {
            type: 'network_error',
            url,
            status: response.status,
            statusText: response.statusText,
            response: errorText.substring(0, 1000), // Limit response size
            timestamp: new Date().toISOString(),
          },
          p_url: window.location.href,
          p_user_agent: navigator.userAgent,
          p_severity: response.status >= 500 ? 'high' : 'medium',
        });
      } catch (logError) {
        console.error('Failed to log network error:', logError);
      }
    }
    
    return response;
  } catch (error) {
    // Log network failures
    const url = typeof args[0] === 'string' ? args[0] : (args[0] instanceof Request ? args[0].url : args[0].toString());
    
    try {
      await supabase.rpc('log_error', {
        p_error_message: `Network Failure: ${error instanceof Error ? error.message : 'Unknown error'}`,
        p_error_stack: error instanceof Error ? error.stack : null,
        p_error_info: {
          type: 'network_failure',
          url,
          timestamp: new Date().toISOString(),
        },
        p_url: window.location.href,
        p_user_agent: navigator.userAgent,
        p_severity: 'high',
      });
    } catch (logError) {
      console.error('Failed to log network failure:', logError);
    }
    
    throw error;
  }
};

// Performance monitoring (optional)
if ('performance' in window && 'getEntriesByType' in performance) {
  // Monitor slow pages
  window.addEventListener('load', () => {
    setTimeout(async () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const loadTime = navigation.loadEventEnd - navigation.fetchStart;
      
      // Log if page load is slower than 5 seconds
      if (loadTime > 5000) {
        try {
          await supabase.rpc('log_error', {
            p_error_message: `Slow Page Load: ${Math.round(loadTime)}ms`,
            p_error_info: {
              type: 'performance_issue',
              loadTime,
              domContentLoadedTime: navigation.domContentLoadedEventEnd - navigation.fetchStart,
              timestamp: new Date().toISOString(),
            },
            p_url: window.location.href,
            p_user_agent: navigator.userAgent,
            p_severity: 'low',
          });
        } catch (logError) {
          console.error('Failed to log performance issue:', logError);
        }
      }
    }, 0);
  });
}
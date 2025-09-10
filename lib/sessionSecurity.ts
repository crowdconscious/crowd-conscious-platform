
import { supabase } from '@/integrations/supabase/client';
import { securityConfig } from '@/config/security';

let sessionTimer: NodeJS.Timeout | null = null;
let lastActivity = Date.now();

export const initializeSessionSecurity = () => {
  // Track user activity
  const trackActivity = () => {
    lastActivity = Date.now();
    resetSessionTimer();
  };

  // Add event listeners for user activity
  const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
  events.forEach(event => {
    document.addEventListener(event, trackActivity, true);
  });

  // Start initial timer
  resetSessionTimer();

  return () => {
    // Cleanup function
    events.forEach(event => {
      document.removeEventListener(event, trackActivity, true);
    });
    if (sessionTimer) {
      clearTimeout(sessionTimer);
    }
  };
};

const resetSessionTimer = () => {
  if (sessionTimer) {
    clearTimeout(sessionTimer);
  }

  sessionTimer = setTimeout(async () => {
    const timeSinceLastActivity = Date.now() - lastActivity;
    
    if (timeSinceLastActivity >= securityConfig.session.timeoutMs) {
      // Session expired due to inactivity
      console.log('Session expired due to inactivity');
      await handleSessionExpiry();
    } else {
      // Reset timer for remaining time
      const remainingTime = securityConfig.session.timeoutMs - timeSinceLastActivity;
      sessionTimer = setTimeout(handleSessionExpiry, remainingTime);
    }
  }, securityConfig.session.timeoutMs);
};

const handleSessionExpiry = async () => {
  try {
    await supabase.auth.signOut();
    
    // Show user-friendly message
    if (typeof window !== 'undefined') {
      alert('Your session has expired due to inactivity. Please sign in again.');
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('Error during session expiry:', error);
  }
};

export const extendSession = async () => {
  if (securityConfig.session.extendOnActivity) {
    try {
      // Refresh the current session
      const { error } = await supabase.auth.refreshSession();
      if (error) {
        console.error('Error refreshing session:', error);
      }
    } catch (error) {
      console.error('Error extending session:', error);
    }
  }
};

export const getSessionTimeRemaining = (): number => {
  const timeSinceLastActivity = Date.now() - lastActivity;
  return Math.max(0, securityConfig.session.timeoutMs - timeSinceLastActivity);
};

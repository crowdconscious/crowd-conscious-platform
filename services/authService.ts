
import { supabase } from '@/integrations/supabase/client';

export const signInWithPassword = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
};

export const signUpWithPassword = async (email: string, password: string, userData: any) => {
  const redirectUrl = `${window.location.origin}/`;
  
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: userData
    }
  });
};

export const signOut = async () => {
  return await supabase.auth.signOut();
};

export const signInWithOAuth = async (provider: 'google' | 'facebook') => {
  return await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/`
    }
  });
};

export const resetPassword = async (email: string) => {
  console.log('Attempting password reset for:', email);
  console.log('Redirect URL:', `${window.location.origin}/reset-password`);
  
  const result = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  });
  
  console.log('Password reset result:', result);
  return result;
};

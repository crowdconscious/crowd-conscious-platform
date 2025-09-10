'use client';

import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, userData: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithFacebook: () => Promise<{ error: any }>;
  forgotPassword: (email: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log('AuthContextProvider rendering - React hooks available?', { useState: typeof useState });
  
  const [user] = useState<User | null>(null);
  const [loading] = useState(false);

  // Minimal stub implementations  
  const handleSignIn = useCallback(async () => ({ error: null }), []);
  const handleSignUp = useCallback(async () => ({ error: null }), []);
  const handleSignOut = useCallback(async () => {}, []);
  const handleGoogleSignIn = useCallback(async () => ({ error: null }), []);
  const handleFacebookSignIn = useCallback(async () => ({ error: null }), []);
  const handleForgotPassword = useCallback(async () => ({ error: null }), []);

  const value = useMemo(() => ({
    user,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    signInWithGoogle: handleGoogleSignIn,
    signInWithFacebook: handleFacebookSignIn,
    forgotPassword: handleForgotPassword,
  }), [user, loading, handleSignIn, handleSignUp, handleSignOut, handleGoogleSignIn, handleFacebookSignIn, handleForgotPassword]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthContextProvider');
  }
  return context;
};
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, type Language, type TranslationKey } from '@/lib/translations';
import { 
  formatCurrency, 
  formatCurrencyDisplay, 
  convertCurrency, 
  getCurrencyInfo,
  type Currency 
} from '@/lib/currency';

// Simple client-side cookie utilities
function getClientCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift();
  }
  return undefined;
}

function setClientCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;
  
  const maxAge = 60 * 60 * 24 * 365; // 1 year
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
}

interface SettingsContextType {
  // Current settings
  language: Language;
  currency: Currency;
  isLoaded: boolean;
  
  // Setters
  setLanguage: (language: Language) => void;
  setCurrency: (currency: Currency) => void;
  
  // Translation functions
  t: (key: TranslationKey) => string;
  tWithParams: (key: TranslationKey, params: Record<string, string | number>) => string;
  
  // Currency functions
  formatCurrency: (amount: number) => string;
  formatCurrencyDisplay: (amountInUSD: number, options?: { showOriginal?: boolean; compact?: boolean }) => string;
  convertFromUSD: (amountInUSD: number) => number;
  getCurrencyInfo: () => typeof getCurrencyInfo extends (currency: Currency) => infer R ? R : never;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Cookie names
const LANGUAGE_COOKIE = 'crowd-conscious-language';
const CURRENCY_COOKIE = 'crowd-conscious-currency';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [currency, setCurrencyState] = useState<Currency>('USD');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from cookies on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load language from cookie
      const savedLanguage = getClientCookie(LANGUAGE_COOKIE) as Language;
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'es')) {
        setLanguageState(savedLanguage);
      } else {
        // Default to browser language if available
        const browserLang = navigator.language?.startsWith('es') ? 'es' : 'en';
        setLanguageState(browserLang);
        setClientCookie(LANGUAGE_COOKIE, browserLang);
      }
      
      // Load currency from cookie
      const savedCurrency = getClientCookie(CURRENCY_COOKIE) as Currency;
      if (savedCurrency && ['USD', 'MXN', 'EUR'].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      } else {
        // Default currency based on language
        const defaultCurrency = savedLanguage === 'es' ? 'MXN' : 'USD';
        setCurrencyState(defaultCurrency);
        setClientCookie(CURRENCY_COOKIE, defaultCurrency);
      }
      
      setIsLoaded(true);
    }
  }, []);

  // Update language with cookie persistence
  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    setClientCookie(LANGUAGE_COOKIE, newLanguage);
    
    // Also update document language attribute
    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLanguage;
    }
    
    console.log(`🌐 Language changed to: ${newLanguage}`);
  };

  // Update currency with cookie persistence
  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    setClientCookie(CURRENCY_COOKIE, newCurrency);
    
    console.log(`💰 Currency changed to: ${newCurrency}`);
  };

  // Translation function
  const t = (key: TranslationKey): string => {
    const translation = translations[language]?.[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key} in language: ${language}`);
      return key;
    }
    return translation;
  };
  
  // Translation with parameters
  const tWithParams = (key: TranslationKey, params: Record<string, string | number>): string => {
    let text = t(key);
    
    // Simple interpolation - replace {{param}} with value
    Object.entries(params).forEach(([param, value]) => {
      text = text.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
    });
    
    return text;
  };

  // Currency formatting function (for current currency)
  const formatCurrencyFn = (amount: number): string => {
    return formatCurrency(amount, currency);
  };

  // Currency display function with conversion
  const formatCurrencyDisplayFn = (
    amountInUSD: number, 
    options?: { showOriginal?: boolean; compact?: boolean }
  ): string => {
    return formatCurrencyDisplay(amountInUSD, currency, options);
  };

  // Convert from USD to current currency
  const convertFromUSD = (amountInUSD: number): number => {
    return convertCurrency(amountInUSD, currency);
  };

  // Get current currency info
  const getCurrencyInfoFn = () => {
    return getCurrencyInfo(currency);
  };

  const value: SettingsContextType = {
    language,
    currency,
    isLoaded,
    setLanguage,
    setCurrency,
    t,
    tWithParams,
    formatCurrency: formatCurrencyFn,
    formatCurrencyDisplay: formatCurrencyDisplayFn,
    convertFromUSD,
    getCurrencyInfo: getCurrencyInfoFn
  };

  // Show loading state until settings are loaded
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// Custom hook to use settings
export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

// Export types for external use
export type { Language, Currency, TranslationKey };
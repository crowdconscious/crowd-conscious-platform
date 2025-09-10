import { useState, useEffect } from 'react';
import { formatCurrency, formatUserCurrency, getUserPreferredCurrency, currencies } from '@/utils/currency';

export const useCurrency = () => {
  const [preferredCurrency, setPreferredCurrencyState] = useState(() => 
    getUserPreferredCurrency()
  );

  const setPreferredCurrency = (currency: string) => {
    localStorage.setItem('preferred_currency', currency);
    setPreferredCurrencyState(currency);
  };

  const format = (amount: number, options?: Parameters<typeof formatCurrency>[2]) => {
    return formatCurrency(amount, preferredCurrency, options);
  };

  const formatCompact = (amount: number) => {
    return formatCurrency(amount, preferredCurrency, { compact: true });
  };

  const getCurrencyInfo = () => {
    return currencies[preferredCurrency] || currencies.USD;
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'preferred_currency' && e.newValue) {
        setPreferredCurrencyState(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return {
    preferredCurrency,
    setPreferredCurrency,
    format,
    formatCompact,
    getCurrencyInfo,
    // Convenience methods
    formatUserCurrency: (amount: number, options?: Parameters<typeof formatCurrency>[2]) => 
      formatUserCurrency(amount, options)
  };
};
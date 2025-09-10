// Currency configuration and conversion rates
export type Currency = 'USD' | 'MXN' | 'EUR';

// Exchange rates (base currency: USD)
export const exchangeRates = {
  USD: 1,
  MXN: 17.5, // 1 USD = 17.5 MXN (approximate)
  EUR: 0.85   // 1 USD = 0.85 EUR (approximate)
};

// Currency formatting configurations
export const currencyConfig = {
  USD: { 
    symbol: '$', 
    locale: 'en-US', 
    code: 'USD',
    name: 'US Dollar',
    flag: '🇺🇸'
  },
  MXN: { 
    symbol: '$', 
    locale: 'es-MX', 
    code: 'MXN',
    name: 'Mexican Peso',
    flag: '🇲🇽'
  },
  EUR: { 
    symbol: '€', 
    locale: 'de-DE', 
    code: 'EUR',
    name: 'Euro',
    flag: '🇪🇺'
  }
};

/**
 * Convert amount from USD to target currency
 */
export function convertCurrency(amountInUSD: number, targetCurrency: Currency): number {
  return Math.round(amountInUSD * exchangeRates[targetCurrency]);
}

/**
 * Convert amount from any currency back to USD
 */
export function convertToUSD(amount: number, fromCurrency: Currency): number {
  return Math.round(amount / exchangeRates[fromCurrency]);
}

/**
 * Format currency amount with proper localization
 */
export function formatCurrency(amount: number, currency: Currency = 'USD'): string {
  const config = currencyConfig[currency];
  
  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: amount >= 1000 ? 0 : 2
    }).format(amount);
  } catch (error) {
    // Fallback formatting if Intl fails
    return `${config.symbol}${amount.toLocaleString()}`;
  }
}

/**
 * Format currency for display in different contexts
 */
export function formatCurrencyDisplay(
  amountInUSD: number, 
  targetCurrency: Currency,
  options?: {
    showOriginal?: boolean;
    compact?: boolean;
  }
): string {
  const convertedAmount = convertCurrency(amountInUSD, targetCurrency);
  const formatted = formatCurrency(convertedAmount, targetCurrency);
  
  if (options?.compact) {
    return formatted;
  }
  
  if (options?.showOriginal && targetCurrency !== 'USD') {
    const originalFormatted = formatCurrency(amountInUSD, 'USD');
    return `${formatted} (${originalFormatted})`;
  }
  
  return formatted;
}

/**
 * Get currency info for UI display
 */
export function getCurrencyInfo(currency: Currency) {
  return currencyConfig[currency];
}

/**
 * Format large numbers with K/M suffixes
 */
export function formatCompactCurrency(amount: number, currency: Currency = 'USD'): string {
  const config = currencyConfig[currency];
  
  if (amount >= 1000000) {
    return `${config.symbol}${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `${config.symbol}${(amount / 1000).toFixed(1)}K`;
  }
  
  return formatCurrency(amount, currency);
}
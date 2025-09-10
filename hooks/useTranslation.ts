'use client';

import { useSettings } from '@/contexts/SettingsContext';
import { translations, type TranslationKey } from '@/lib/translations';

/**
 * Hook for accessing translations in components
 */
export function useTranslation() {
  const { language } = useSettings();
  
  /**
   * Get translation for a key
   */
  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] || key;
  };
  
  /**
   * Get translation with interpolation support
   */
  const tWithParams = (key: TranslationKey, params: Record<string, string | number>): string => {
    let text = translations[language]?.[key] || key;
    
    // Simple interpolation - replace {{param}} with value
    Object.entries(params).forEach(([param, value]) => {
      text = text.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
    });
    
    return text;
  };
  
  /**
   * Get plural translation (simple implementation)
   */
  const tPlural = (
    singleKey: TranslationKey, 
    pluralKey: TranslationKey, 
    count: number
  ): string => {
    return count === 1 ? t(singleKey) : t(pluralKey);
  };
  
  return {
    t,
    tWithParams,
    tPlural,
    language,
    isSpanish: language === 'es',
    isEnglish: language === 'en'
  };
}

/**
 * Higher-order component for providing translation context
 */
export function withTranslation<P extends object>(
  Component: React.ComponentType<P & { t: (key: TranslationKey) => string }>
) {
  return function WrappedComponent(props: P) {
    const { t } = useTranslation();
    return <Component {...props} t={t} />;
  };
}


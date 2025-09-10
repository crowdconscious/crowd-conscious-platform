'use client';

import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import {
  SunIcon,
  MoonIcon,
  LanguageIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

export default function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [language, setLanguage] = useState('en');
  const [currency, setCurrency] = useState('USD');
  
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  
  // Simple translation function for now
  const t = (key: string) => {
    const translations: Record<string, string> = {
      settings: 'Settings',
      theme: 'Theme',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      language: 'Language',
      currency: 'Currency',
      cleanAir: 'Clean Air',
      cleanWater: 'Clean Water',
      safeCities: 'Safe Cities',
      zeroWaste: 'Zero Waste',
      fairTrade: 'Fair Trade'
    };
    return translations[key] || key;
  };

  return (
    <div className="card space-y-6">
      <h2 className="text-xl font-semibold text-foreground">{t('settings')}</h2>
      
      {/* Theme Toggle */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">
          {t('theme')}
        </label>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${theme === 'light' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <SunIcon className="w-4 h-4" />
            <span>{t('lightMode')}</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${theme === 'dark' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <MoonIcon className="w-4 h-4" />
            <span>{t('darkMode')}</span>
          </button>
        </div>
      </div>

      {/* Language Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">
          {t('language')}
        </label>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setLanguage('en')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${language === 'en' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <LanguageIcon className="w-4 h-4" />
            <span>English</span>
          </button>
          <button
            onClick={() => setLanguage('es')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${language === 'es' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <LanguageIcon className="w-4 h-4" />
            <span>Español</span>
          </button>
        </div>
      </div>

      {/* Currency Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">
          {t('currency')}
        </label>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setCurrency('USD')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${currency === 'USD' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <CurrencyDollarIcon className="w-4 h-4" />
            <span>USD</span>
          </button>
          <button
            onClick={() => setCurrency('MXN')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 border
            ${currency === 'MXN' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 border-gray-300'}`}
          >
            <CurrencyDollarIcon className="w-4 h-4" />
            <span>MXN</span>
          </button>
        </div>
      </div>

      {/* Core Values Preview */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">
          Core Values
        </label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="core-value-clean-air rounded-lg p-3 text-center">
            <div className="text-xs font-medium">{t('cleanAir')}</div>
          </div>
          <div className="core-value-clean-water rounded-lg p-3 text-center">
            <div className="text-xs font-medium">{t('cleanWater')}</div>
          </div>
          <div className="core-value-safe-cities rounded-lg p-3 text-center">
            <div className="text-xs font-medium">{t('safeCities')}</div>
          </div>
          <div className="core-value-zero-waste rounded-lg p-3 text-center">
            <div className="text-xs font-medium">{t('zeroWaste')}</div>
          </div>
          <div className="core-value-fair-trade rounded-lg p-3 text-center">
            <div className="text-xs font-medium">{t('fairTrade')}</div>
          </div>
        </div>
      </div>

      {/* Quick Theme Toggle Button */}
      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={toggleTheme}
          className="btn btn-outline w-full"
        >
          <span>Toggle Theme</span>
          {theme === 'dark' ? (
            <SunIcon className="w-4 h-4" />
          ) : (
            <MoonIcon className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}

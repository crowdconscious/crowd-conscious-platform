'use client';

import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import { useSettings } from '@/contexts/SettingsContext';
import { useTheme } from 'next-themes';
import {
  SunIcon,
  MoonIcon,
  LanguageIcon,
  CurrencyDollarIcon,
  CheckIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { 
    language, 
    currency, 
    setLanguage, 
    setCurrency, 
    t, 
    formatCurrencyDisplay,
    getCurrencyInfo
  } = useSettings();
  const { theme, setTheme } = useTheme();

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
  };

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="min-h-screen p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold text-high-contrast mb-2">
                {t('settings')}
              </h1>
              <p className="text-medium-contrast text-lg">
                Customize your Crowd Conscious experience
              </p>
            </div>

            {/* Settings Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              
              {/* Theme Settings Card */}
              <div className="bg-card p-6 rounded-lg border">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-teal-100 dark:bg-teal-900 rounded-lg mr-4">
                    {theme === 'dark' ? (
                      <MoonIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    ) : (
                      <SunIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-high-contrast">{t('theme')}</h2>
                    <p className="text-medium-contrast text-sm">Choose your preferred theme</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`relative flex items-center p-4 rounded-lg border-2 transition-all duration-200 ${
                      theme === 'light'
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-900'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <SunIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-3" />
                    <span className="text-high-contrast font-medium">{t('lightMode')}</span>
                    {theme === 'light' && (
                      <CheckIcon className="w-5 h-5 text-teal-600 absolute right-3" />
                    )}
                  </button>
                  
                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`relative flex items-center p-4 rounded-lg border-2 transition-all duration-200 ${
                      theme === 'dark'
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-900'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <MoonIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-3" />
                    <span className="text-high-contrast font-medium">{t('darkMode')}</span>
                    {theme === 'dark' && (
                      <CheckIcon className="w-5 h-5 text-teal-600 absolute right-3" />
                    )}
                  </button>
                </div>
              </div>

              {/* Language Settings Card */}
              <div className="bg-card p-6 rounded-lg border">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg mr-4">
                    <LanguageIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-high-contrast">{t('language')}</h2>
                    <p className="text-medium-contrast text-sm">Select your preferred language</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => setLanguage('en')}
                    className={`relative flex items-center p-4 rounded-lg border-2 transition-all duration-200 ${
                      language === 'en'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <GlobeAltIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-3" />
                    <span className="text-high-contrast font-medium">English</span>
                    {language === 'en' && (
                      <CheckIcon className="w-5 h-5 text-blue-600 absolute right-3" />
                    )}
                  </button>
                  
                  <button
                    onClick={() => setLanguage('es')}
                    className={`relative flex items-center p-4 rounded-lg border-2 transition-all duration-200 ${
                      language === 'es'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <GlobeAltIcon className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-3" />
                    <span className="text-high-contrast font-medium">Español</span>
                    {language === 'es' && (
                      <CheckIcon className="w-5 h-5 text-blue-600 absolute right-3" />
                    )}
                  </button>
                </div>
              </div>

              {/* Currency Settings Card */}
              <div className="bg-card p-6 rounded-lg border">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg mr-4">
                    <CurrencyDollarIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-high-contrast">{t('currency')}</h2>
                    <p className="text-medium-contrast text-sm">Choose your currency preference</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['USD', 'MXN', 'EUR'] as const).map((curr) => {
                    const currInfo = require('@/lib/currency').getCurrencyInfo(curr);
                    return (
                      <button
                        key={curr}
                        onClick={() => setCurrency(curr)}
                        className={`relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 ${
                          currency === curr
                            ? 'border-green-500 bg-green-50 dark:bg-green-900'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className="text-2xl mb-1">{currInfo.flag}</div>
                        <span className="text-high-contrast font-medium text-sm">{curr}</span>
                        <span className="text-xs text-gray-500 mt-1">{currInfo.symbol}</span>
                        {currency === curr && (
                          <CheckIcon className="w-4 h-4 text-green-600 absolute top-2 right-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
                
                {/* Currency Preview */}
                <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="space-y-2">
                    <p className="text-sm text-medium-contrast">
                      Preview: {formatCurrencyDisplay(1500, { compact: true })}
                    </p>
                    <p className="text-xs text-gray-500">
                      {getCurrencyInfo().flag} {getCurrencyInfo().name}
                    </p>
                    {currency !== 'USD' && (
                      <p className="text-xs text-gray-400">
                        Original: $1,500 USD
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Core Values Preview Card */}
              <div className="bg-card p-6 rounded-lg border">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-high-contrast mb-2">Core Values</h2>
                  <p className="text-medium-contrast text-sm">Environmental and social impact areas</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="core-value-clean-air rounded-lg p-3 text-center">
                    <div className="text-xs font-medium text-white">{t('cleanAir')}</div>
                  </div>
                  <div className="core-value-clean-water rounded-lg p-3 text-center">
                    <div className="text-xs font-medium text-white">{t('cleanWater')}</div>
                  </div>
                  <div className="core-value-safe-cities rounded-lg p-3 text-center">
                    <div className="text-xs font-medium text-white">{t('safeCities')}</div>
                  </div>
                  <div className="core-value-zero-waste rounded-lg p-3 text-center">
                    <div className="text-xs font-medium text-white">{t('zeroWaste')}</div>
                  </div>
                  <div className="core-value-fair-trade rounded-lg p-3 text-center col-span-2 md:col-span-1">
                    <div className="text-xs font-medium text-white">{t('fairTrade')}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Settings Summary */}
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="text-lg font-semibold text-high-contrast mb-4">Current Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-medium-contrast">{t('theme')}:</span>
                  <span className="text-high-contrast font-medium capitalize">{theme}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-medium-contrast">{t('language')}:</span>
                  <span className="text-high-contrast font-medium">
                    {language === 'en' ? 'English' : 'Español'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-medium-contrast">{t('currency')}:</span>
                  <span className="text-high-contrast font-medium">{currency}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

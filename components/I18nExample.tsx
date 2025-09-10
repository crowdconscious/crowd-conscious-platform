import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/**
 * Example component demonstrating i18n system usage
 * This is for documentation purposes and shows best practices
 */
const I18nExample: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [language, setLanguage] = useState('en');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [userCount] = useState(42);
  const [sponsorshipAmount] = useState(1500.50);
  
  // Mock data for demonstration
  const availableLanguages = [
    { code: 'en', nativeName: 'English' },
    { code: 'es', nativeName: 'Español' },
    { code: 'fr', nativeName: 'Français' }
  ];
  
  // Simple translation function
  const t = (key: string) => {
    const translations: Record<string, string> = {
      'common.dashboard': 'Dashboard',
      'settings.language': 'Language',
      'navigation.home': 'Home',
      'navigation.communities': 'Communities',
      'navigation.events': 'Events',
      'settings.notifications': 'Notifications',
      'common.save': 'Save',
      'common.loading': 'Loading',
      'auth.signIn': 'Sign In',
      'settings.currency': 'Currency',
      'settings.appearance': 'Appearance',
      'themes.dark': 'Dark',
      'themes.light': 'Light',
      'themes.midnight': 'Midnight',
      'community.members': 'Members'
    };
    return translations[key] || key;
  };
  
  const format = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: preferredCurrency
    }).format(amount);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('common.dashboard')} - i18n Example</CardTitle>
          <CardDescription>
            Demonstrating internationalization features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Language Switching */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{t('settings.language')}</h3>
            <div className="flex gap-4 items-center">
              <Badge variant="outline">Current: {language}</Badge>
            </div>
            <div className="flex gap-2">
              {availableLanguages.map(lang => (
                <Button 
                  key={lang.code}
                  variant={language === lang.code ? "default" : "outline"}
                  size="sm"
                  onClick={() => setLanguage(lang.code)}
                >
                  {lang.nativeName}
                </Button>
              ))}
            </div>
          </div>

          {/* Translation Examples */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Translation Examples</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p><strong>{t('navigation.home')}</strong>: {t('navigation.home')}</p>
                <p><strong>{t('navigation.communities')}</strong>: {t('navigation.communities')}</p>
                <p><strong>{t('navigation.events')}</strong>: {t('navigation.events')}</p>
                <p><strong>{t('settings.notifications')}</strong>: {t('settings.notifications')}</p>
              </div>
              <div className="space-y-2">
                <p><strong>{t('common.save')}</strong>: {t('common.save')}</p>
                <p><strong>{t('common.loading')}</strong>: {t('common.loading')}</p>
                <p><strong>{t('auth.signIn')}</strong>: {t('auth.signIn')}</p>
                <p><strong>{t('settings.currency')}</strong>: {t('settings.currency')}</p>
              </div>
            </div>
          </div>

          {/* Currency Examples */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{t('settings.currency')} Examples</h3>
            <div className="flex items-center gap-4">
              <Badge>Current: {preferredCurrency}</Badge>
              <div className="flex gap-2">
                {['USD', 'EUR', 'MXN', 'BRL'].map(currency => (
                  <Button
                    key={currency}
                    variant={preferredCurrency === currency ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPreferredCurrency(currency)}
                  >
                    {currency}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p>Sponsorship amount: {format(sponsorshipAmount)}</p>
              <p>Formatted: {format(sponsorshipAmount)}</p>
            </div>
          </div>

          {/* Theme Examples */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{t('settings.appearance')}</h3>
            <div className="flex items-center gap-4">
              <Badge>Current: {t(`themes.${theme}`)}</Badge>
              <div className="flex gap-2">
                {(['dark', 'light', 'midnight'] as const).map(themeOption => (
                  <Button
                    key={themeOption}
                    variant={theme === themeOption ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme(themeOption)}
                  >
                    {t(`themes.${themeOption}`)}
                  </Button>
                ))}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>{t(`themes.${theme}Desc`)}</p>
            </div>
          </div>

          {/* Parametrized Translation Example */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Dynamic Content</h3>
            <div className="space-y-1">
              <p>Static: {t('community.members')}</p>
              <p>With context: You have {userCount} {t('community.members').toLowerCase()}</p>
              <p>Currency context: Sponsorship of {format(sponsorshipAmount)}</p>
            </div>
          </div>

          {/* CSS Theme Variables Demo */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">CSS Theme Variables</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-4 rounded themed-card">
                <p className="text-sm">themed-card</p>
                <p className="text-xs themed-text-secondary">Secondary text</p>
              </div>
              <div className="p-4 rounded bg-themed-secondary border-themed">
                <p className="text-sm text-themed-primary">Custom themed</p>
                <p className="text-xs text-themed-accent">Accent color</p>
              </div>
              <div className="p-4 rounded" style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-primary)'
              }}>
                <p className="text-sm">CSS Variables</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Direct usage</p>
              </div>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default I18nExample;
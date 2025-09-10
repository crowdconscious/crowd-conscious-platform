# Internationalization (i18n) System

This project uses a custom React i18n system that supports multiple languages and provides comprehensive translation functionality.

## Setup

The i18n system is already configured in `src/main.tsx` with the `I18nProvider` wrapper:

```tsx
import { I18nProvider } from './contexts/I18nContext';

root.render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>
);
```

## Supported Languages

- **English (en)** - Default language
- **Spanish (es)** - Español
- **French (fr)** - Français  
- **Portuguese (pt)** - Português

## Usage

### Basic Translation Hook

```tsx
import { useTranslation } from '@/contexts/I18nContext';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('settings.title')}</h1>
      <p>{t('settings.basicPreferences')}</p>
    </div>
  );
};
```

### Full i18n Hook (with language switching)

```tsx
import { useI18n } from '@/contexts/I18nContext';

const LanguageSettings = () => {
  const { language, setLanguage, t, availableLanguages } = useI18n();
  
  return (
    <div>
      <h2>{t('settings.language')}</h2>
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        {availableLanguages.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
};
```

### Translation with Parameters

```tsx
// In translations.ts
const translations = {
  en: {
    welcome: 'Welcome {{name}}! You have {{count}} messages.'
  },
  es: {
    welcome: '¡Bienvenido {{name}}! Tienes {{count}} mensajes.'
  }
};

// In component
const WelcomeMessage = ({ userName, messageCount }) => {
  const { t } = useTranslation();
  
  return (
    <p>{t('welcome', { name: userName, count: messageCount })}</p>
  );
};
```

## Available Translation Keys

### Common
- `common.communities` - "Communities"
- `common.dashboard` - "Dashboard"  
- `common.profile` - "Profile"
- `common.settings` - "Settings"
- `common.loading` - "Loading..."
- `common.save` - "Save"
- `common.cancel` - "Cancel"

### Authentication
- `auth.signIn` - "Sign In"
- `auth.signUp` - "Sign Up"
- `auth.email` - "Email"
- `auth.password` - "Password"

### Settings
- `settings.title` - "Settings"
- `settings.language` - "Language"
- `settings.appearance` - "Appearance"
- `settings.currency` - "Currency"
- `settings.notifications` - "Notifications"
- `settings.save` - "Save Changes"
- `settings.saved` - "Settings saved successfully"

### Themes
- `themes.dark` - "Dark"  
- `themes.light` - "Light"
- `themes.midnight` - "Midnight"
- `themes.darkDesc` - "Easy on the eyes"

### Navigation
- `navigation.home` - "Home"
- `navigation.communities` - "Communities"
- `navigation.map` - "Map"
- `navigation.events` - "Events"

## Components

### LanguageSwitcher Component

Pre-built component for language switching:

```tsx
import LanguageSwitcher from '@/components/LanguageSwitcher';

const Header = () => (
  <div>
    <LanguageSwitcher compact={true} showIcon={true} />
  </div>
);
```

### CurrencyDisplay Component

Component for displaying formatted currency:

```tsx
import CurrencyDisplay from '@/components/CurrencyDisplay';

const PriceTag = ({ price }) => (
  <div>
    <CurrencyDisplay 
      amount={price} 
      compact={false} 
      className="text-lg font-bold"
    />
  </div>
);
```

## Utility Hooks

### useCurrency Hook

```tsx
import { useCurrency } from '@/hooks/useCurrency';

const PricingPage = () => {
  const { format, formatCompact, preferredCurrency, setPreferredCurrency } = useCurrency();
  
  return (
    <div>
      <p>Price: {format(1999.99)}</p>
      <p>Compact: {formatCompact(1999.99)}</p>
      <p>Currency: {preferredCurrency}</p>
    </div>
  );
};
```

### useTheme Hook

```tsx
import { useTheme } from '@/hooks/useTheme';

const ThemeSettings = () => {
  const { theme, setTheme, isDark } = useTheme();
  
  return (
    <div>
      <p>Current theme: {theme}</p>
      <button onClick={() => setTheme('dark')}>Dark Mode</button>
      <button onClick={() => setTheme('light')}>Light Mode</button>
    </div>
  );
};
```

## Adding New Translations

1. **Add to translations.ts**:
```tsx
export const translations = {
  en: {
    myNewSection: {
      title: 'My New Feature',
      description: 'This is a new feature'
    }
  },
  es: {
    myNewSection: {
      title: 'Mi Nueva Función',
      description: 'Esta es una nueva función'
    }
  }
  // ... add to all languages
};
```

2. **Use in components**:
```tsx
const { t } = useTranslation();
return <h1>{t('myNewSection.title')}</h1>;
```

## Browser Language Detection

The system automatically detects the user's browser language on first visit and falls back to English if the detected language is not supported.

## Persistence

- **Language**: Stored in `localStorage` as `preferred_language`
- **Currency**: Stored in `localStorage` as `preferred_currency`  
- **Theme**: Stored in `localStorage` as `preferred_theme`

All preferences sync across browser tabs automatically.

## CSS Theme Variables

Themes use CSS custom properties that update automatically:

```css
/* Available theme variables */
:root {
  --bg-primary: #0F0F0F;
  --bg-secondary: #1A1A1A;
  --text-primary: #FFFFFF;
  --text-secondary: #A0A0A0;
  --accent-primary: #14B8A6;
  /* ... more variables */
}
```

Use in your CSS:
```css
.my-component {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  border-color: var(--accent-primary);
}
```

## Best Practices

1. **Always use translation keys** instead of hardcoded strings
2. **Group related translations** under meaningful namespaces
3. **Keep keys descriptive** but not too verbose
4. **Add translations for all supported languages** when adding new keys
5. **Use parameters** for dynamic content instead of string concatenation
6. **Test with different languages** to ensure UI layouts work properly
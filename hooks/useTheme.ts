import { useState, useEffect } from 'react';

type Theme = 'dark' | 'light' | 'midnight';

export const useTheme = () => {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Get theme from localStorage or default to dark
    const stored = localStorage.getItem('preferred_theme') as Theme;
    if (stored && ['dark', 'light', 'midnight'].includes(stored)) {
      return stored;
    }
    return 'dark';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('preferred_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    // Apply theme on mount
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'preferred_theme' && e.newValue) {
        const newTheme = e.newValue as Theme;
        if (['dark', 'light', 'midnight'].includes(newTheme)) {
          setThemeState(newTheme);
          document.documentElement.setAttribute('data-theme', newTheme);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return {
    theme,
    setTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    isMidnight: theme === 'midnight'
  };
};
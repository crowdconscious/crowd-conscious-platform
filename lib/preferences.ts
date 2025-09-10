import { supabase } from '@/integrations/supabase/client';

export interface UserPreferences {
  id?: string;
  user_id: string;
  language: string;
  theme: string;
  currency: string;
  timezone: string;
  email_notifications: boolean;
  push_notifications: boolean;
  marketing_emails: boolean;
  data_sharing: boolean;
  created_at?: string;
  updated_at?: string;
}

export const loadUserPreferences = async (userId: string): Promise<UserPreferences | null> => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error loading user preferences:', error);
    return null;
  }
};

export const saveUserPreferences = async (preferences: UserPreferences): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('user_preferences')
      .upsert(preferences);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error saving user preferences:', error);
    return false;
  }
};

export const applyUserPreferences = (preferences: UserPreferences) => {
  // Apply theme
  document.documentElement.setAttribute('data-theme', preferences.theme);
  
  // Store currency preference
  localStorage.setItem('preferred_currency', preferences.currency);
  
  // Store language preference
  localStorage.setItem('preferred_language', preferences.language);
  
  // Store theme preference
  localStorage.setItem('preferred_theme', preferences.theme);

  // Set document language
  document.documentElement.lang = preferences.language;
};

export const getDefaultPreferences = (userId: string): UserPreferences => {
  return {
    user_id: userId,
    language: 'en',
    theme: 'dark',
    currency: 'USD',
    timezone: 'America/Mexico_City',
    email_notifications: true,
    push_notifications: true,
    marketing_emails: false,
    data_sharing: false,
  };
};
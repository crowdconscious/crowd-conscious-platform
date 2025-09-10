
import { supabase } from '@/integrations/supabase/client';
import { securityConfig } from '@/config/security';
import { sanitizeText } from './inputSanitization';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedData?: any;
}

export const validateBusinessData = (data: any): ValidationResult => {
  const errors: string[] = [];
  const sanitizedData: any = {};

  // Validate and sanitize business name
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Business name is required');
  } else if (data.name.length > securityConfig.validation.maxBusinessNameLength) {
    errors.push(`Business name must be less than ${securityConfig.validation.maxBusinessNameLength} characters`);
  } else {
    sanitizedData.name = sanitizeText(data.name);
  }

  // Validate and sanitize description
  if (data.description && data.description.length > securityConfig.validation.maxDescriptionLength) {
    errors.push(`Description must be less than ${securityConfig.validation.maxDescriptionLength} characters`);
  } else if (data.description) {
    sanitizedData.description = sanitizeText(data.description);
  }

  // Validate email format
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  } else if (data.email) {
    sanitizedData.email = sanitizeText(data.email);
  }

  // Validate phone number
  if (data.phone) {
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      errors.push('Phone number must be between 10-15 digits');
    } else {
      sanitizedData.phone = cleanPhone;
    }
  }

  // Validate address
  if (data.address && data.address.length > 200) {
    errors.push('Address must be less than 200 characters');
  } else if (data.address) {
    sanitizedData.address = sanitizeText(data.address);
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData: errors.length === 0 ? sanitizedData : undefined
  };
};

export const validateUserProfileData = (data: any): ValidationResult => {
  const errors: string[] = [];
  const sanitizedData: any = {};

  // Validate and sanitize full name
  if (!data.full_name || data.full_name.trim().length === 0) {
    errors.push('Full name is required');
  } else if (data.full_name.length > securityConfig.validation.maxNameLength) {
    errors.push(`Name must be less than ${securityConfig.validation.maxNameLength} characters`);
  } else {
    sanitizedData.full_name = sanitizeText(data.full_name);
  }

  // Validate email
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  } else if (data.email && data.email.length > securityConfig.validation.maxEmailLength) {
    errors.push(`Email must be less than ${securityConfig.validation.maxEmailLength} characters`);
  } else if (data.email) {
    sanitizedData.email = sanitizeText(data.email);
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData: errors.length === 0 ? sanitizedData : undefined
  };
};

export const verifyAdminRole = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .single();

    if (error) {
      console.error('Error verifying admin role:', error);
      return false;
    }

    return !!data;
  } catch (error) {
    console.error('Error in admin verification:', error);
    return false;
  }
};

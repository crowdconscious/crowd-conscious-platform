
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validatePassword = (password: string): PasswordValidationResult => {
  const errors: string[] = [];
  
  // Check minimum length (increased to 12 characters)
  if (password.length < 12) {
    errors.push('Password must be at least 12 characters long');
  }
  
  // Check maximum length
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters long');
  }
  
  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  // Check for at least one number
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  // Check for at least one special character
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  // Check for common patterns (enhanced security)
  if (/(.)\1{2,}/.test(password)) {
    errors.push('Password cannot contain repeated characters');
  }
  
  if (/123|abc|qwe|password|admin/i.test(password)) {
    errors.push('Password cannot contain common patterns');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const getPasswordStrengthScore = (password: string): number => {
  let score = 0;
  
  if (password.length >= 12) score += 25;
  if (password.length >= 16) score += 10;
  if (/[A-Z]/.test(password)) score += 20;
  if (/[a-z]/.test(password)) score += 20;
  if (/[0-9]/.test(password)) score += 15;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 15;
  
  // Bonus for complexity
  if (/[A-Z].*[a-z].*[0-9].*[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 10;
  if (password.length >= 20) score += 5;
  
  return Math.min(score, 100);
};

export const getPasswordStrengthLabel = (score: number): string => {
  if (score < 40) return 'Weak';
  if (score < 70) return 'Fair';
  if (score < 90) return 'Good';
  return 'Strong';
};

export const getPasswordStrengthColor = (score: number): string => {
  if (score < 40) return 'text-red-500';
  if (score < 70) return 'text-orange-500';
  if (score < 90) return 'text-yellow-500';
  return 'text-green-500';
};


import { useState } from 'react';
import { sanitizeText, sanitizeBusinessName, validateEmail, validatePhoneNumber } from '@/utils/inputSanitization';
import { validatePassword } from '@/utils/passwordValidation';

export const useRegisterProForm = () => {
  const [formData, setFormData] = useState({
    // Personal Details
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    // Business Details
    businessName: '',
    businessType: '',
    businessDescription: ''
  });

  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    // Apply input sanitization based on field type
    switch (name) {
      case 'fullName':
        sanitizedValue = sanitizeText(value);
        break;
      case 'email':
        sanitizedValue = value.toLowerCase().trim();
        break;
      case 'phoneNumber':
        sanitizedValue = value.replace(/[^\d\s\-\+\(\)]/g, '');
        break;
      case 'businessName':
        sanitizedValue = sanitizeBusinessName(value);
        break;
      case 'businessDescription':
        // For business description, only remove dangerous HTML characters but preserve all spaces
        sanitizedValue = value.replace(/[<>]/g, '');
        break;
      case 'password':
      case 'confirmPassword':
        // Do not sanitize passwords to allow any character
        sanitizedValue = value;
        break;
      default:
        sanitizedValue = sanitizeText(value);
    }

    setFormData(prev => ({ ...prev, [name]: sanitizedValue }));
    
    // Real-time password strength checking
    if (name === 'password') {
      const validation = validatePassword(sanitizedValue);
      setPasswordStrength(validation.isValid ? 100 : 50);
    }
  };

  return {
    formData,
    passwordStrength,
    handleInputChange
  };
};
